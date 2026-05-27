import { ProcessService } from './process.service';
import { CreateProcessDto } from './dto/create-process.dto';
import { CreateProcessRecordDto } from './dto/create-process-record.dto';
import { OfflineSyncDto } from './dto/offline-sync.dto';
export declare class ProcessController {
    private readonly processService;
    constructor(processService: ProcessService);
    createProcess(dto: CreateProcessDto): Promise<import("../entities").ProcessEntity>;
    getAllProcesses(): Promise<import("../entities").ProcessEntity[]>;
    getProcessById(id: string): Promise<import("../entities").ProcessEntity>;
    updateProcess(id: string, dto: Partial<CreateProcessDto>): Promise<import("../entities").ProcessEntity>;
    deleteProcess(id: string): Promise<void>;
    createProcessRecord(dto: CreateProcessRecordDto): Promise<import("../entities").ProcessRecordEntity>;
    getProcessRecords(page?: string, pageSize?: string, batchId?: string, processId?: string): Promise<{
        data: import("../entities").ProcessRecordEntity[];
        total: number;
    }>;
    getProcessRecordById(id: string): Promise<import("../entities").ProcessRecordEntity>;
    updateProcessRecord(id: string, dto: Partial<CreateProcessRecordDto>): Promise<import("../entities").ProcessRecordEntity>;
    syncOfflineRecords(dto: OfflineSyncDto): Promise<import("./dto/offline-sync.dto").SyncResultDto>;
    getProcessRecordsByBatchId(batchId: string): Promise<import("../entities").ProcessRecordEntity[]>;
}
