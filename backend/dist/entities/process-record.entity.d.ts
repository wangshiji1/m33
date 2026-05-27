import { BatchEntity } from './batch.entity';
import { ProcessEntity } from './process.entity';
export declare class ProcessRecordEntity {
    id: string;
    batchId: string;
    batch: BatchEntity;
    processId: string;
    process: ProcessEntity;
    processName: string;
    equipmentCode: string;
    equipmentName: string;
    operator: string;
    startTime: Date;
    endTime: Date;
    duration: number;
    inputQuantity: number;
    outputQuantity: number;
    defectiveQuantity: number;
    status: string;
    parameters: Record<string, any>;
    remarks: string;
    version: number;
    clientTimestamp: Date;
    isFromOffline: boolean;
    createdAt: Date;
}
