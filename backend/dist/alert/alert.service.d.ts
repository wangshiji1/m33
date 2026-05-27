import { Repository } from 'typeorm';
import { AlertEntity, BatchEntity, MaterialEntity, ProcessRecordEntity } from '../entities';
import { CreateAlertDto, UpdateAlertDto } from './dto/alert.dto';
export declare class AlertService {
    private alertRepository;
    private batchRepository;
    private materialRepository;
    private processRecordRepository;
    constructor(alertRepository: Repository<AlertEntity>, batchRepository: Repository<BatchEntity>, materialRepository: Repository<MaterialEntity>, processRecordRepository: Repository<ProcessRecordEntity>);
    createAlert(dto: CreateAlertDto): Promise<AlertEntity>;
    getAlerts(page?: number, pageSize?: number, status?: string, severity?: string, alertType?: string): Promise<{
        data: AlertEntity[];
        total: number;
    }>;
    getAlertById(id: string): Promise<AlertEntity>;
    updateAlert(id: string, dto: UpdateAlertDto): Promise<AlertEntity>;
    deleteAlert(id: string): Promise<void>;
    getAlertStats(): Promise<any>;
    detectBatchTimeouts(): Promise<AlertEntity[]>;
    detectMaterialShortages(): Promise<AlertEntity[]>;
    detectAllAnomalies(): Promise<{
        batchTimeouts: AlertEntity[];
        materialShortages: AlertEntity[];
    }>;
    batchAcknowledge(alertIds: string[], userId: string): Promise<void>;
    batchResolve(alertIds: string[], userId: string, note?: string): Promise<void>;
}
