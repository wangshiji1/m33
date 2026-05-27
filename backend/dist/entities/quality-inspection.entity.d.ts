import { BatchEntity } from './batch.entity';
export declare class QualityInspectionEntity {
    id: string;
    batchId: string;
    batch: BatchEntity;
    processId: string;
    processName: string;
    inspectionType: string;
    inspector: string;
    inspectionTime: Date;
    sampleQuantity: number;
    inspectedQuantity: number;
    qualifiedQuantity: number;
    defectiveQuantity: number;
    result: string;
    inspectionItems: Array<{
        name: string;
        standard: string;
        actual: string;
        result: string;
    }>;
    defects: Array<{
        type: string;
        description: string;
        quantity: number;
    }>;
    remarks: string;
    attachmentUrl: string;
    createdAt: Date;
}
