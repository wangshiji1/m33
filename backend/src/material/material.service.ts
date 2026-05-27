import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MaterialEntity, BatchEntity } from '../entities';
import { CreateMaterialDto } from './dto/create-material.dto';

@Injectable()
export class MaterialService {
  constructor(
    @InjectRepository(MaterialEntity)
    private materialRepository: Repository<MaterialEntity>,
    @InjectRepository(BatchEntity)
    private batchRepository: Repository<BatchEntity>,
  ) {}

  async createMaterial(dto: CreateMaterialDto): Promise<MaterialEntity> {
    const material = this.materialRepository.create({
      ...dto,
      productionDate: dto.productionDate ? new Date(dto.productionDate) : null,
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
      status: dto.status || 'available',
    });
    return this.materialRepository.save(material);
  }

  async getMaterials(
    page: number = 1,
    pageSize: number = 20,
    materialType?: string,
    status?: string,
    search?: string,
  ): Promise<{ data: MaterialEntity[]; total: number }> {
    const query = this.materialRepository.createQueryBuilder('material')
      .orderBy('material.createdAt', 'DESC');

    if (materialType) {
      query.andWhere('material.materialType = :materialType', { materialType });
    }
    if (status) {
      query.andWhere('material.status = :status', { status });
    }
    if (search) {
      query.andWhere('(material.materialCode LIKE :search OR material.materialName LIKE :search)', {
        search: `%${search}%`,
      });
    }

    const [data, total] = await query
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { data, total };
  }

  async getMaterialById(id: string): Promise<MaterialEntity> {
    const material = await this.materialRepository.findOne({
      where: { id },
      relations: ['batches'],
    });
    if (!material) {
      throw new NotFoundException('物料不存在');
    }
    return material;
  }

  async getMaterialByCode(materialCode: string): Promise<MaterialEntity> {
    const material = await this.materialRepository.findOne({
      where: { materialCode },
      relations: ['batches'],
    });
    if (!material) {
      throw new NotFoundException('物料不存在');
    }
    return material;
  }

  async updateMaterial(id: string, dto: Partial<CreateMaterialDto>): Promise<MaterialEntity> {
    const updateData: any = { ...dto };
    if (dto.productionDate) updateData.productionDate = new Date(dto.productionDate);
    if (dto.expiryDate) updateData.expiryDate = new Date(dto.expiryDate);
    
    await this.materialRepository.update(id, updateData);
    return this.getMaterialById(id);
  }

  async deleteMaterial(id: string): Promise<void> {
    const result = await this.materialRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('物料不存在');
    }
  }

  async getMaterialTraceability(materialId: string): Promise<any> {
    const material = await this.getMaterialById(materialId);
    const batches = await this.batchRepository.find({
      where: { materialId },
      relations: ['processRecords', 'qualityInspections'],
      order: { createdAt: 'DESC' },
    });

    return {
      material: {
        id: material.id,
        materialCode: material.materialCode,
        materialName: material.materialName,
        materialType: material.materialType,
        specification: material.specification,
        quantity: material.quantity,
        supplier: material.supplier,
        batchNo: material.batchNo,
        productionDate: material.productionDate,
        status: material.status,
      },
      usedInBatches: batches.map(batch => ({
        id: batch.id,
        batchCode: batch.batchCode,
        productName: batch.productName,
        quantity: batch.quantity,
        status: batch.status,
        startTime: batch.startTime,
        endTime: batch.endTime,
        processCount: batch.processRecords?.length || 0,
        qualityCount: batch.qualityInspections?.length || 0,
      })),
    };
  }

  async updateMaterialQuantity(id: string, quantity: number, operation: 'add' | 'subtract'): Promise<MaterialEntity> {
    const material = await this.getMaterialById(id);
    
    if (operation === 'add') {
      material.quantity = Number(material.quantity) + quantity;
    } else {
      if (Number(material.quantity) < quantity) {
        throw new Error('库存不足');
      }
      material.quantity = Number(material.quantity) - quantity;
    }

    return this.materialRepository.save(material);
  }
}
