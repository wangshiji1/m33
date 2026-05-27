import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QualityInspectionEntity } from '../entities';
import { CreateInspectionDto } from './dto/create-inspection.dto';

@Injectable()
export class QualityService {
  constructor(
    @InjectRepository(QualityInspectionEntity)
    private inspectionRepository: Repository<QualityInspectionEntity>,
  ) {}

  async createInspection(dto: CreateInspectionDto): Promise<QualityInspectionEntity> {
    const inspection = this.inspectionRepository.create({
      ...dto,
      inspectionTime: new Date(dto.inspectionTime),
      result: dto.result || 'pending',
    });
    return this.inspectionRepository.save(inspection);
  }

  async getInspections(
    page: number = 1,
    pageSize: number = 20,
    batchId?: string,
    result?: string,
    inspectionType?: string,
  ): Promise<{ data: QualityInspectionEntity[]; total: number }> {
    const query = this.inspectionRepository.createQueryBuilder('inspection')
      .leftJoinAndSelect('inspection.batch', 'batch')
      .orderBy('inspection.inspectionTime', 'DESC');

    if (batchId) {
      query.andWhere('inspection.batchId = :batchId', { batchId });
    }
    if (result) {
      query.andWhere('inspection.result = :result', { result });
    }
    if (inspectionType) {
      query.andWhere('inspection.inspectionType = :inspectionType', { inspectionType });
    }

    const [data, total] = await query
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { data, total };
  }

  async getInspectionById(id: string): Promise<QualityInspectionEntity> {
    const inspection = await this.inspectionRepository.findOne({
      where: { id },
      relations: ['batch'],
    });
    if (!inspection) {
      throw new NotFoundException('质检记录不存在');
    }
    return inspection;
  }

  async updateInspection(id: string, dto: Partial<CreateInspectionDto>): Promise<QualityInspectionEntity> {
    const updateData: any = { ...dto };
    if (dto.inspectionTime) updateData.inspectionTime = new Date(dto.inspectionTime);
    
    await this.inspectionRepository.update(id, updateData);
    return this.getInspectionById(id);
  }

  async deleteInspection(id: string): Promise<void> {
    const result = await this.inspectionRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('质检记录不存在');
    }
  }

  async getQualityStatistics(): Promise<any> {
    const result = await this.inspectionRepository
      .createQueryBuilder('inspection')
      .select('inspection.result', 'result')
      .addSelect('COUNT(*)', 'count')
      .groupBy('inspection.result')
      .getRawMany();

    return result.reduce((acc, item) => {
      acc[item.result] = parseInt(item.count);
      return acc;
    }, {});
  }

  async getFirstPassYield(startDate?: string, endDate?: string): Promise<number> {
    const query = this.inspectionRepository.createQueryBuilder('inspection');
    
    if (startDate) {
      query.andWhere('inspection.inspectionTime >= :startDate', { startDate: new Date(startDate) });
    }
    if (endDate) {
      query.andWhere('inspection.inspectionTime <= :endDate', { endDate: new Date(endDate) });
    }

    const inspections = await query.getMany();
    
    if (inspections.length === 0) return 100;

    const totalQuantity = inspections.reduce((sum, i) => sum + (i.inspectedQuantity || 0), 0);
    const qualifiedQuantity = inspections.reduce((sum, i) => sum + (i.qualifiedQuantity || 0), 0);

    return totalQuantity > 0 ? Math.round((qualifiedQuantity / totalQuantity) * 10000) / 100 : 0;
  }

  async getBatchInspections(batchId: string): Promise<QualityInspectionEntity[]> {
    return this.inspectionRepository.find({
      where: { batchId },
      order: { inspectionTime: 'ASC' },
    });
  }
}
