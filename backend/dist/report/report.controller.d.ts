import { Response } from 'express';
import { ReportService } from './report.service';
export declare class ReportController {
    private readonly reportService;
    constructor(reportService: ReportService);
    generateProductionReport(startDate: string, endDate: string, format: 'excel' | 'pdf', res: Response): Promise<void>;
    generateBatchReport(batchId: string, res: Response): Promise<void>;
    getProductionTaktAnalysis(startDate: string, endDate: string): Promise<any>;
    getProcessTrendAnalysis(processId: string, days?: string): Promise<any>;
}
