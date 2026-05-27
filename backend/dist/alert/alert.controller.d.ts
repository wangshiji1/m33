import { AlertService } from './alert.service';
import { CreateAlertDto, UpdateAlertDto } from './dto/alert.dto';
export declare class AlertController {
    private readonly alertService;
    constructor(alertService: AlertService);
    createAlert(dto: CreateAlertDto): Promise<import("../entities").AlertEntity>;
    getAlerts(page?: string, pageSize?: string, status?: string, severity?: string, alertType?: string): Promise<{
        data: import("../entities").AlertEntity[];
        total: number;
    }>;
    getAlertStats(): Promise<any>;
    getAlertById(id: string): Promise<import("../entities").AlertEntity>;
    updateAlert(id: string, dto: UpdateAlertDto): Promise<import("../entities").AlertEntity>;
    deleteAlert(id: string): Promise<void>;
    detectBatchTimeouts(): Promise<import("../entities").AlertEntity[]>;
    detectMaterialShortages(): Promise<import("../entities").AlertEntity[]>;
    detectAllAnomalies(): Promise<{
        batchTimeouts: import("../entities").AlertEntity[];
        materialShortages: import("../entities").AlertEntity[];
    }>;
    batchAcknowledge(body: {
        alertIds: string[];
        userId: string;
    }): Promise<void>;
    batchResolve(body: {
        alertIds: string[];
        userId: string;
        note?: string;
    }): Promise<void>;
}
