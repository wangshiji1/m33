export declare class SplitBatchItemDto {
    batchCode: string;
    quantity: number;
}
export declare class SplitBatchDto {
    sourceBatchId: string;
    targetBatches: SplitBatchItemDto[];
}
export declare class MergeBatchDto {
    sourceBatchIds: string[];
    targetBatchCode: string;
    productName: string;
}
