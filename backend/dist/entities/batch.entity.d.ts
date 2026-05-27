import { MaterialEntity } from './material.entity';
import { ProcessRecordEntity } from './process-record.entity';
import { QualityInspectionEntity } from './quality-inspection.entity';
export declare class BatchEntity {
    id: string;
    batchCode: string;
    productName: string;
    quantity: number;
    unit: string;
    materialId: string;
    material: MaterialEntity;
    status: string;
    startTime: Date;
    endTime: Date;
    currentProcess: string;
    operator: string;
    customFields: Record<string, any>;
    processRecords: ProcessRecordEntity[];
    qualityInspections: QualityInspectionEntity[];
    createdAt: Date;
    updatedAt: Date;
}
