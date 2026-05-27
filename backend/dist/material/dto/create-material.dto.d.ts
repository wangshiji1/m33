export declare class CreateMaterialDto {
    materialCode: string;
    materialName: string;
    materialType: string;
    specification?: string;
    unit?: string;
    quantity?: number;
    supplier?: string;
    batchNo?: string;
    productionDate?: string;
    expiryDate?: string;
    status?: string;
    properties?: Record<string, any>;
}
