import { Repository, DataSource } from 'typeorm';
import { ProcessEntity, ProcessRecordEntity } from '../entities';
import { CreateProcessDto } from './dto/create-process.dto';
import { CreateProcessRecordDto } from './dto/create-process-record.dto';
import { OfflineSyncDto, SyncResultDto } from './dto/offline-sync.dto';
export declare class ProcessService {
    private processRepository;
    private processRecordRepository;
    private dataSource;
    constructor(processRepository: Repository<ProcessEntity>, processRecordRepository: Repository<ProcessRecordEntity>, dataSource: DataSource);
    createProcess(dto: CreateProcessDto): Promise<ProcessEntity>;
    getAllProcesses(): Promise<ProcessEntity[]>;
    getProcessById(id: string): Promise<ProcessEntity>;
    updateProcess(id: string, dto: Partial<CreateProcessDto>): Promise<ProcessEntity>;
    deleteProcess(id: string): Promise<void>;
    createProcessRecord(dto: CreateProcessRecordDto): Promise<ProcessRecordEntity>;
    getProcessRecords(page?: number, pageSize?: number, batchId?: string, processId?: string): Promise<{
        data: ProcessRecordEntity[];
        total: number;
    }>;
    getProcessRecordById(id: string): Promise<ProcessRecordEntity>;
    updateProcessRecord(id: string, dto: Partial<CreateProcessRecordDto>): Promise<ProcessRecordEntity>;
    syncOfflineRecords(dto: OfflineSyncDto): Promise<SyncResultDto>;
    getProcessRecordsByBatchId(batchId: string): Promise<ProcessRecordEntity[]>;
}
