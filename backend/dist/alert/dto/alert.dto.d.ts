export declare enum AlertType {
    BATCH_TIMEOUT = "batch_timeout",
    MATERIAL_SHORTAGE = "material_shortage",
    QUALITY_ISSUE = "quality_issue",
    EQUIPMENT_ALERT = "equipment_alert",
    PROCESS_DELAY = "process_delay"
}
export declare enum AlertSeverity {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    CRITICAL = "critical"
}
export declare enum AlertStatus {
    PENDING = "pending",
    ACKNOWLEDGED = "acknowledged",
    RESOLVED = "resolved",
    DISMISSED = "dismissed"
}
export declare class CreateAlertDto {
    alertType: string;
    severity: string;
    title: string;
    description?: string;
    batchId?: string;
    materialId?: string;
    details?: Record<string, any>;
}
export declare class UpdateAlertDto {
    status?: string;
    resolvedBy?: string;
    resolutionNote?: string;
}
