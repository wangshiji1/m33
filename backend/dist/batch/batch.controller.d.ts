import { BatchService } from './batch.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { SplitBatchDto, MergeBatchDto } from './dto/split-batch.dto';
export declare class BatchController {
    private readonly batchService;
    constructor(batchService: BatchService);
    createBatch(dto: CreateBatchDto): Promise<import("../entities").BatchEntity>;
    getBatches(page?: string, pageSize?: string, status?: string, search?: string): Promise<{
        data: import("../entities").BatchEntity[];
        total: number;
    }>;
    getBatchStatistics(): Promise<any>;
    getBatchById(id: string): Promise<import("../entities").BatchEntity>;
    getBatchByCode(batchCode: string): Promise<import("../entities").BatchEntity>;
    getBatchTraceability(id: string): Promise<any>;
    updateBatch(id: string, dto: Partial<CreateBatchDto>): Promise<import("../entities").BatchEntity>;
    updateBatchStatus(id: string, body: {
        status: string;
    }): Promise<import("../entities").BatchEntity>;
    deleteBatch(id: string): Promise<void>;
    splitBatch(dto: SplitBatchDto): Promise<import("../entities").BatchEntity[]>;
    mergeBatch(dto: MergeBatchDto): Promise<import("../entities").BatchEntity>;
}
