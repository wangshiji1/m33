import { ProcessRecordEntity } from './process-record.entity';
export declare class ProcessEntity {
    id: string;
    processCode: string;
    processName: string;
    description: string;
    department: string;
    sequence: number;
    status: string;
    requiredParameters: string[];
    standardTime: Record<string, any>;
    processRecords: ProcessRecordEntity[];
    createdAt: Date;
    updatedAt: Date;
}
