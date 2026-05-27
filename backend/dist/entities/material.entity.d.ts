import { BatchEntity } from './batch.entity';
export declare class MaterialEntity {
    id: string;
    materialCode: string;
    materialName: string;
    materialType: string;
    specification: string;
    unit: string;
    quantity: number;
    supplier: string;
    batchNo: string;
    productionDate: Date;
    expiryDate: Date;
    status: string;
    properties: Record<string, any>;
    batches: BatchEntity[];
    createdAt: Date;
    updatedAt: Date;
}
