import { Repository, DataSource } from 'typeorm';
import { BatchEntity, ProcessRecordEntity, MaterialEntity } from '../entities';
import { CreateBatchDto } from './dto/create-batch.dto';
import { SplitBatchDto, MergeBatchDto } from './dto/split-batch.dto';
export declare class BatchService {
    private batchRepository;
    private processRecordRepository;
    private materialRepository;
    private dataSource;
    constructor(batchRepository: Repository<BatchEntity>, processRecordRepository: Repository<ProcessRecordEntity>, materialRepository: Repository<MaterialEntity>, dataSource: DataSource);
    createBatch(dto: CreateBatchDto): Promise<BatchEntity>;
    getBatches(page?: number, pageSize?: number, status?: string, search?: string): Promise<{
        data: BatchEntity[];
        total: number;
    }>;
    getBatchById(id: string): Promise<BatchEntity>;
    getBatchByCode(batchCode: string): Promise<BatchEntity>;
    updateBatch(id: string, dto: Partial<CreateBatchDto>): Promise<BatchEntity>;
    updateBatchStatus(id: string, status: string): Promise<BatchEntity>;
    deleteBatch(id: string): Promise<void>;
    getBatchTraceability(batchId: string): Promise<any>;
    getBatchStatistics(): Promise<any>;
    splitBatch(dto: SplitBatchDto): Promise<BatchEntity[]>;
    mergeBatch(dto: MergeBatchDto): Promise<BatchEntity>;
}
