import { Repository } from 'typeorm';
import { BatchEntity, ProcessRecordEntity, QualityInspectionEntity, MaterialEntity, ProcessEntity } from '../entities';
export declare class ReportService {
    private batchRepository;
    private processRecordRepository;
    private inspectionRepository;
    private materialRepository;
    private processRepository;
    constructor(batchRepository: Repository<BatchEntity>, processRecordRepository: Repository<ProcessRecordEntity>, inspectionRepository: Repository<QualityInspectionEntity>, materialRepository: Repository<MaterialEntity>, processRepository: Repository<ProcessEntity>);
    generateProductionReport(startDate: string, endDate: string, format?: 'excel' | 'pdf'): Promise<Buffer>;
    private generateExcelReport;
    private generatePdfReport;
    generateBatchReport(batchId: string): Promise<Buffer>;
    private getStatusText;
    private getResultText;
    getProductionTaktAnalysis(startDate: string, endDate: string): Promise<any>;
    getProcessTrendAnalysis(processId: string, days?: number): Promise<any>;
}
