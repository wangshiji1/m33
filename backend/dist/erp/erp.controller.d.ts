import { ErpService } from './erp.service';
import { ErpSyncConfigDto, TriggerSyncDto, ErpDataDto } from './dto/erp.dto';
export declare class ErpController {
    private readonly erpService;
    constructor(erpService: ErpService);
    configureErp(config: ErpSyncConfigDto): Promise<{
        configured: boolean;
    }>;
    getSyncLogs(page?: string, pageSize?: string, status?: string, direction?: string, entityType?: string): Promise<{
        data: import("../entities").ErpSyncLogEntity[];
        total: number;
    }>;
    getSyncStats(): Promise<any>;
    triggerSync(dto: TriggerSyncDto): Promise<import("../entities").ErpSyncLogEntity>;
    receiveErpData(dto: ErpDataDto): Promise<{
        successCount: number;
        errorCount: number;
    }>;
    testConnection(erpSystem: string): Promise<{
        connected: boolean;
        message?: string;
    }>;
}
