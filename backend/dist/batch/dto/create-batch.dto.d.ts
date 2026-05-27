export declare class CreateBatchDto {
    batchCode: string;
    productName: string;
    quantity: number;
    unit?: string;
    materialId?: string;
    status?: string;
    startTime?: string;
    operator?: string;
    customFields?: Record<string, any>;
}
