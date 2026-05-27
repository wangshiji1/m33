import { BatchEntity } from './batch.entity';
import { MaterialEntity } from './material.entity';
export declare class AlertEntity {
    id: string;
    alertType: string;
    severity: string;
    title: string;
    description: string;
    batchId: string;
    batch: BatchEntity;
    materialId: string;
    material: MaterialEntity;
    details: Record<string, any>;
    status: string;
    resolvedAt: Date;
    resolvedBy: string;
    resolutionNote: string;
    createdAt: Date;
    updatedAt: Date;
}
