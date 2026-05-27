export declare enum SyncDirection {
    TO_ERP = "to_erp",
    FROM_ERP = "from_erp"
}
export declare enum SyncType {
    FULL = "full",
    INCREMENTAL = "incremental"
}
export declare enum EntityType {
    MATERIAL = "material",
    BATCH = "batch",
    PROCESS_RECORD = "process_record",
    QUALITY_INSPECTION = "quality_inspection"
}
export declare enum ErpSystem {
    SAP = "sap",
    ORACLE = "oracle",
    UFIDA = "ufida",
    KINGDEE = "kingdee",
    CUSTOM = "custom"
}
export declare class ErpSyncConfigDto {
    erpSystem: string;
    apiUrl?: string;
    apiKey?: string;
    username?: string;
    password?: string;
    additionalConfig?: Record<string, any>;
}
export declare class TriggerSyncDto {
    direction: string;
    syncType: string;
    entityType: string;
    recordIds?: string[];
    filters?: Record<string, any>;
}
export declare class ErpDataDto {
    entityType: string;
    records: any[];
    syncToken?: string;
}
