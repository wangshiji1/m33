export declare class OfflineProcessRecordDto {
    id: string;
    batchId: string;
    processId: string;
    processName?: string;
    equipmentCode?: string;
    equipmentName?: string;
    operator: string;
    startTime: Date;
    endTime?: Date;
    duration?: number;
    inputQuantity?: number;
    outputQuantity?: number;
    defectiveQuantity?: number;
    status?: string;
    parameters?: Record<string, any>;
    remarks?: string;
    version: number;
    clientTimestamp: Date;
}
export declare class OfflineSyncDto {
    records: OfflineProcessRecordDto[];
    deviceId: string;
}
export declare class SyncResultDto {
    successCount: number;
    conflictCount: number;
    errorCount: number;
    conflicts: Array<{
        recordId: string;
        reason: string;
        serverVersion?: number;
        clientVersion?: number;
    }>;
    errors: Array<{
        recordId: string;
        message: string;
    }>;
}
