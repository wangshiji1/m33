export declare class CreateProcessRecordDto {
    batchId: string;
    processId: string;
    processName?: string;
    equipmentCode?: string;
    equipmentName?: string;
    operator: string;
    startTime: string;
    endTime?: string;
    duration?: number;
    inputQuantity?: number;
    outputQuantity?: number;
    defectiveQuantity?: number;
    status?: string;
    parameters?: Record<string, any>;
    remarks?: string;
}
