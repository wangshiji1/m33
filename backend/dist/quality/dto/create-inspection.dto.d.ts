export declare class CreateInspectionDto {
    batchId: string;
    processId?: string;
    processName?: string;
    inspectionType: string;
    inspector?: string;
    inspectionTime: string;
    sampleQuantity?: number;
    inspectedQuantity?: number;
    qualifiedQuantity?: number;
    defectiveQuantity?: number;
    result?: string;
    inspectionItems?: Array<{
        name: string;
        standard: string;
        actual: string;
        result: string;
    }>;
    defects?: Array<{
        type: string;
        description: string;
        quantity: number;
    }>;
    remarks?: string;
    attachmentUrl?: string;
}
