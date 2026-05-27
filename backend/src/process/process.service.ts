import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ProcessEntity, ProcessRecordEntity } from '../entities';
import { CreateProcessDto } from './dto/create-process.dto';
import { CreateProcessRecordDto } from './dto/create-process-record.dto';
import { OfflineSyncDto, SyncResultDto } from './dto/offline-sync.dto';

@Injectable()
export class ProcessService {
  constructor(
    @InjectRepository(ProcessEntity)
    private processRepository: Repository<ProcessEntity>,
    @InjectRepository(ProcessRecordEntity)
    private processRecordRepository: Repository<ProcessRecordEntity>,
    private dataSource: DataSource,
  ) {}

  async createProcess(dto: CreateProcessDto): Promise<ProcessEntity> {
    const process = this.processRepository.create({
      ...dto,
      status: 'active',
    });
    return this.processRepository.save(process);
  }

  async getAllProcesses(): Promise<ProcessEntity[]> {
    return this.processRepository.find({
      order: { sequence: 'ASC', createdAt: 'DESC' },
    });
  }

  async getProcessById(id: string): Promise<ProcessEntity> {
    const process = await this.processRepository.findOne({ where: { id } });
    if (!process) {
      throw new NotFoundException('工序不存在');
    }
    return process;
  }

  async updateProcess(id: string, dto: Partial<CreateProcessDto>): Promise<ProcessEntity> {
    await this.processRepository.update(id, dto);
    return this.getProcessById(id);
  }

  async deleteProcess(id: string): Promise<void> {
    const result = await this.processRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('工序不存在');
    }
  }

  async createProcessRecord(dto: CreateProcessRecordDto): Promise<ProcessRecordEntity> {
    const process = await this.getProcessById(dto.processId);
    const record = this.processRecordRepository.create({
      ...dto,
      processName: process.processName,
      startTime: new Date(dto.startTime),
      endTime: dto.endTime ? new Date(dto.endTime) : null,
      status: dto.status || 'in_progress',
    });
    return this.processRecordRepository.save(record);
  }

  async getProcessRecords(
    page: number = 1,
    pageSize: number = 20,
    batchId?: string,
    processId?: string,
  ): Promise<{ data: ProcessRecordEntity[]; total: number }> {
    const query = this.processRecordRepository.createQueryBuilder('record')
      .leftJoinAndSelect('record.batch', 'batch')
      .leftJoinAndSelect('record.process', 'process')
      .orderBy('record.createdAt', 'DESC');

    if (batchId) {
      query.andWhere('record.batchId = :batchId', { batchId });
    }
    if (processId) {
      query.andWhere('record.processId = :processId', { processId });
    }

    const [data, total] = await query
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { data, total };
  }

  async getProcessRecordById(id: string): Promise<ProcessRecordEntity> {
    const record = await this.processRecordRepository.findOne({
      where: { id },
      relations: ['batch', 'process'],
    });
    if (!record) {
      throw new NotFoundException('工序记录不存在');
    }
    return record;
  }

  async updateProcessRecord(id: string, dto: Partial<CreateProcessRecordDto>): Promise<ProcessRecordEntity> {
    const updateData: any = { ...dto };
    if (dto.startTime) updateData.startTime = new Date(dto.startTime);
    if (dto.endTime) updateData.endTime = new Date(dto.endTime);
    
    await this.processRecordRepository.update(id, updateData);
    return this.getProcessRecordById(id);
  }

  async syncOfflineRecords(dto: OfflineSyncDto): Promise<SyncResultDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const result: SyncResultDto = {
      successCount: 0,
      conflictCount: 0,
      errorCount: 0,
      conflicts: [],
      errors: [],
    };

    try {
      const sortedRecords = [...dto.records].sort((a, b) => 
        new Date(a.clientTimestamp).getTime() - new Date(b.clientTimestamp).getTime()
      );

      for (const record of sortedRecords) {
        try {
          const existingRecord = await queryRunner.manager.findOne(ProcessRecordEntity, {
            where: { id: record.id },
          });

          if (!existingRecord) {
            const newRecord = queryRunner.manager.create(ProcessRecordEntity, {
              ...record,
              startTime: new Date(record.startTime),
              endTime: record.endTime ? new Date(record.endTime) : null,
              clientTimestamp: new Date(record.clientTimestamp),
              isFromOffline: true,
              version: record.version,
            });
            await queryRunner.manager.save(newRecord);
            result.successCount++;
          } else {
            if (record.version > existingRecord.version) {
              const updateData = {
                ...record,
                startTime: new Date(record.startTime),
                endTime: record.endTime ? new Date(record.endTime) : null,
                clientTimestamp: new Date(record.clientTimestamp),
                isFromOffline: true,
                version: record.version,
              };
              delete (updateData as any).id;
              await queryRunner.manager.update(ProcessRecordEntity, existingRecord.id, updateData);
              result.successCount++;
            } else if (record.version === existingRecord.version) {
              const clientTime = new Date(record.clientTimestamp).getTime();
              const serverTime = existingRecord.clientTimestamp 
                ? new Date(existingRecord.clientTimestamp).getTime() 
                : new Date(existingRecord.createdAt).getTime();
              
              if (clientTime > serverTime) {
                const updateData = {
                  ...record,
                  startTime: new Date(record.startTime),
                  endTime: record.endTime ? new Date(record.endTime) : null,
                  clientTimestamp: new Date(record.clientTimestamp),
                  isFromOffline: true,
                  version: record.version + 1,
                };
                delete (updateData as any).id;
                await queryRunner.manager.update(ProcessRecordEntity, existingRecord.id, updateData);
                result.successCount++;
              } else {
                result.conflictCount++;
                result.conflicts.push({
                  recordId: record.id,
                  reason: '服务器版本较新',
                  serverVersion: existingRecord.version,
                  clientVersion: record.version,
                });
              }
            } else {
              result.conflictCount++;
              result.conflicts.push({
                recordId: record.id,
                reason: '客户端版本过低',
                serverVersion: existingRecord.version,
                clientVersion: record.version,
              });
            }
          }
        } catch (error) {
          result.errorCount++;
          result.errors.push({
            recordId: record.id,
            message: error instanceof Error ? error.message : '未知错误',
          });
        }
      }

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getProcessRecordsByBatchId(batchId: string): Promise<ProcessRecordEntity[]> {
    return this.processRecordRepository.find({
      where: { batchId },
      order: { startTime: 'ASC', version: 'ASC' },
    });
  }
}
