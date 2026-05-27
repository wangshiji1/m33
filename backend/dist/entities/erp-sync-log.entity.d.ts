export declare class ErpSyncLogEntity {
    id: string;
    syncType: string;
    direction: string;
    entityType: string;
    erpSystem: string;
    status: string;
    totalRecords: number;
    successCount: number;
    errorCount: number;
    errorDetails: Array<{
        recordId?: string;
        message: string;
    }>;
    syncToken: string;
    startedAt: Date;
    completedAt: Date;
    metadata: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}
