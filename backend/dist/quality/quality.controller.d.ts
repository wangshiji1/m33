import { QualityService } from './quality.service';
import { CreateInspectionDto } from './dto/create-inspection.dto';
export declare class QualityController {
    private readonly qualityService;
    constructor(qualityService: QualityService);
    createInspection(dto: CreateInspectionDto): Promise<import("../entities").QualityInspectionEntity>;
    getInspections(page?: string, pageSize?: string, batchId?: string, result?: string, inspectionType?: string): Promise<{
        data: import("../entities").QualityInspectionEntity[];
        total: number;
    }>;
    getQualityStatistics(): Promise<any>;
    getFirstPassYield(startDate?: string, endDate?: string): Promise<number>;
    getBatchInspections(batchId: string): Promise<import("../entities").QualityInspectionEntity[]>;
    getInspectionById(id: string): Promise<import("../entities").QualityInspectionEntity>;
    updateInspection(id: string, dto: Partial<CreateInspectionDto>): Promise<import("../entities").QualityInspectionEntity>;
    deleteInspection(id: string): Promise<void>;
}
