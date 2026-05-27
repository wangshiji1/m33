export declare class CreateProcessDto {
    processCode: string;
    processName: string;
    description?: string;
    department?: string;
    sequence?: number;
    requiredParameters?: string[];
    standardTime?: Record<string, any>;
}
