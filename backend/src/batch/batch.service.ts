import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BatchEntity, ProcessRecordEntity, MaterialEntity } from '../entities';
import { CreateBatchDto } from './dto/create-batch.dto';
import { SplitBatchDto, MergeBatchDto } from './dto/split-batch.dto';

@Injectable()
export class BatchService {
  constructor(
    @InjectRepository(BatchEntity)
    private batchRepository: Repository<BatchEntity>,
    @InjectRepository(ProcessRecordEntity)
    private processRecordRepository: Repository<ProcessRecordEntity>,
    @InjectRepository(MaterialEntity)
    private materialRepository: Repository<MaterialEntity>,
    private dataSource: DataSource,
  ) {}

  async createBatch(dto: CreateBatchDto): Promise<BatchEntity> {
    const batch = this.batchRepository.create({
      ...dto,
      startTime: dto.startTime ? new Date(dto.startTime) : new Date(),
      status: dto.status || 'created',
    });
    return this.batchRepository.save(batch);
  }

  async getBatches(
    page: number = 1,
    pageSize: number = 20,
    status?: string,
    search?: string,
  ): Promise<{ data: BatchEntity[]; total: number }> {
    const query = this.batchRepository.createQueryBuilder('batch')
      .leftJoinAndSelect('batch.material', 'material')
      .orderBy('batch.createdAt', 'DESC');

    if (status) {
      query.andWhere('batch.status = :status', { status });
    }
    if (search) {
      query.andWhere('(batch.batchCode LIKE :search OR batch.productName LIKE :search)', {
        search: `%${search}%`,
      });
    }

    const [data, total] = await query
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { data, total };
  }

  async getBatchById(id: string): Promise<BatchEntity> {
    const batch = await this.batchRepository.findOne({
      where: { id },
      relations: ['material', 'processRecords', 'qualityInspections'],
    });
    if (!batch) {
      throw new NotFoundException('批次不存在');
    }
    return batch;
  }

  async getBatchByCode(batchCode: string): Promise<BatchEntity> {
    const batch = await this.batchRepository.findOne({
      where: { batchCode },
      relations: ['material', 'processRecords', 'qualityInspections'],
    });
    if (!batch) {
      throw new NotFoundException('批次不存在');
    }
    return batch;
  }

  async updateBatch(id: string, dto: Partial<CreateBatchDto>): Promise<BatchEntity> {
    const updateData: any = { ...dto };
    if (dto.startTime) updateData.startTime = new Date(dto.startTime);
    
    await this.batchRepository.update(id, updateData);
    return this.getBatchById(id);
  }

  async updateBatchStatus(id: string, status: string): Promise<BatchEntity> {
    const batch = await this.getBatchById(id);
    batch.status = status;
    
    if (status === 'completed') {
      batch.endTime = new Date();
    } else if (status === 'in_progress' && !batch.startTime) {
      batch.startTime = new Date();
    }
    
    return this.batchRepository.save(batch);
  }

  async deleteBatch(id: string): Promise<void> {
    const result = await this.batchRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('批次不存在');
    }
  }

  async getBatchTraceability(batchId: string): Promise<any> {
    const batch = await this.getBatchById(batchId);
    const processRecords = await this.processRecordRepository.find({
      where: { batchId },
      order: { startTime: 'ASC' },
    });

    return {
      batch: {
        id: batch.id,
        batchCode: batch.batchCode,
        productName: batch.productName,
        quantity: batch.quantity,
        status: batch.status,
        startTime: batch.startTime,
        endTime: batch.endTime,
      },
      material: batch.material ? {
        id: batch.material.id,
        materialCode: batch.material.materialCode,
        materialName: batch.material.materialName,
        supplier: batch.material.supplier,
        batchNo: batch.material.batchNo,
      } : null,
      processFlow: processRecords.map(record => ({
        id: record.id,
        processName: record.processName,
        equipmentCode: record.equipmentCode,
        equipmentName: record.equipmentName,
        operator: record.operator,
        startTime: record.startTime,
        endTime: record.endTime,
        duration: record.duration,
        inputQuantity: record.inputQuantity,
        outputQuantity: record.outputQuantity,
        defectiveQuantity: record.defectiveQuantity,
        status: record.status,
        parameters: record.parameters,
      })),
    };
  }

  async getBatchStatistics(): Promise<any> {
    const result = await this.batchRepository
      .createQueryBuilder('batch')
      .select('batch.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('batch.status')
      .getRawMany();

    return result.reduce((acc, item) => {
      acc[item.status] = parseInt(item.count);
      return acc;
    }, {});
  }

  async splitBatch(dto: SplitBatchDto): Promise<BatchEntity[]> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const sourceBatch = await queryRunner.manager.findOne(BatchEntity, {
        where: { id: dto.sourceBatchId },
        relations: ['material'],
      });

      if (!sourceBatch) {
        throw new NotFoundException('源批次不存在');
      }

      const totalTargetQuantity = dto.targetBatches.reduce((sum, item) => sum + item.quantity, 0);
      if (Math.abs(totalTargetQuantity - sourceBatch.quantity) > 0.0001) {
        throw new BadRequestException('拆分后批次总数量必须等于源批次数量');
      }

      const existingCodes = await queryRunner.manager.findOne(BatchEntity, {
        where: dto.targetBatches.map(item => ({ batchCode: item.batchCode })),
      });

      if (existingCodes) {
        throw new BadRequestException('目标批次编码已存在');
      }

      const newBatches: BatchEntity[] = [];

      for (const target of dto.targetBatches) {
        const newBatch = queryRunner.manager.create(BatchEntity, {
          batchCode: target.batchCode,
          productName: sourceBatch.productName,
          quantity: target.quantity,
          unit: sourceBatch.unit,
          materialId: sourceBatch.materialId,
          status: 'created',
          startTime: sourceBatch.startTime,
          operator: sourceBatch.operator,
          customFields: sourceBatch.customFields,
        });
        newBatches.push(await queryRunner.manager.save(newBatch));
      }

      await queryRunner.manager.delete(BatchEntity, sourceBatch.id);

      await queryRunner.commitTransaction();
      return newBatches;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async mergeBatch(dto: MergeBatchDto): Promise<BatchEntity> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingBatch = await queryRunner.manager.findOne(BatchEntity, {
        where: { batchCode: dto.targetBatchCode },
      });

      if (existingBatch) {
        throw new BadRequestException('目标批次编码已存在');
      }

      const sourceBatches = await queryRunner.manager.findByIds(BatchEntity, dto.sourceBatchIds, {
        relations: ['material'],
      });

      if (sourceBatches.length !== dto.sourceBatchIds.length) {
        throw new NotFoundException('部分源批次不存在');
      }

      const materialIds = new Set(sourceBatches.map(b => b.materialId));
      if (materialIds.size > 1) {
        throw new BadRequestException('合并批次必须使用同一物料');
      }

      const totalQuantity = sourceBatches.reduce((sum, batch) => sum + batch.quantity, 0);
      const materialId = sourceBatches[0].materialId;
      const unit = sourceBatches[0].unit;

      const mergedBatch = queryRunner.manager.create(BatchEntity, {
        batchCode: dto.targetBatchCode,
        productName: dto.productName,
        quantity: totalQuantity,
        unit,
        materialId,
        status: 'created',
        startTime: new Date(),
      });

      const result = await queryRunner.manager.save(mergedBatch);

      await queryRunner.manager.delete(BatchEntity, dto.sourceBatchIds);

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
