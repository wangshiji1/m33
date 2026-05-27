import { Repository } from 'typeorm';
import { ErpSyncLogEntity, MaterialEntity, BatchEntity, ProcessRecordEntity, QualityInspectionEntity } from '../entities';
import { ErpSyncConfigDto, TriggerSyncDto, ErpDataDto } from './dto/erp.dto';
export declare class ErpService {
    private syncLogRepository;
    private materialRepository;
    private batchRepository;
    private processRecordRepository;
    private qualityInspectionRepository;
    private erpClients;
    private syncConfigs;
    constructor(syncLogRepository: Repository<ErpSyncLogEntity>, materialRepository: Repository<MaterialEntity>, batchRepository: Repository<BatchEntity>, processRecordRepository: Repository<ProcessRecordEntity>, qualityInspectionRepository: Repository<QualityInspectionEntity>);
    configureErp(config: ErpSyncConfigDto): Promise<{
        configured: boolean;
    }>;
    getSyncLogs(page?: number, pageSize?: number, status?: string, direction?: string, entityType?: string): Promise<{
        data: ErpSyncLogEntity[];
        total: number;
    }>;
    getSyncStats(): Promise<any>;
    triggerSync(dto: TriggerSyncDto): Promise<ErpSyncLogEntity>;
    private pushToErp;
    private pullFromErp;
    private getDataForSync;
    private transformToErpFormat;
    private transformFromErpFormat;
    private saveToMes;
    private getErpClient;
    receiveErpData(dto: ErpDataDto): Promise<{
        successCount: number;
        errorCount: number;
    }>;
    testConnection(erpSystem: string): Promise<{
        connected: boolean;
        message?: string;
    }>;
}
