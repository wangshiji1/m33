import { Repository } from 'typeorm';
import { QualityInspectionEntity } from '../entities';
import { CreateInspectionDto } from './dto/create-inspection.dto';
export declare class QualityService {
    private inspectionRepository;
    constructor(inspectionRepository: Repository<QualityInspectionEntity>);
    createInspection(dto: CreateInspectionDto): Promise<QualityInspectionEntity>;
    getInspections(page?: number, pageSize?: number, batchId?: string, result?: string, inspectionType?: string): Promise<{
        data: QualityInspectionEntity[];
        total: number;
    }>;
    getInspectionById(id: string): Promise<QualityInspectionEntity>;
    updateInspection(id: string, dto: Partial<CreateInspectionDto>): Promise<QualityInspectionEntity>;
    deleteInspection(id: string): Promise<void>;
    getQualityStatistics(): Promise<any>;
    getFirstPassYield(startDate?: string, endDate?: string): Promise<number>;
    getBatchInspections(batchId: string): Promise<QualityInspectionEntity[]>;
}
