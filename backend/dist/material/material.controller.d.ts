import { MaterialService } from './material.service';
import { CreateMaterialDto } from './dto/create-material.dto';
export declare class MaterialController {
    private readonly materialService;
    constructor(materialService: MaterialService);
    createMaterial(dto: CreateMaterialDto): Promise<import("../entities").MaterialEntity>;
    getMaterials(page?: string, pageSize?: string, materialType?: string, status?: string, search?: string): Promise<{
        data: import("../entities").MaterialEntity[];
        total: number;
    }>;
    getMaterialById(id: string): Promise<import("../entities").MaterialEntity>;
    getMaterialByCode(materialCode: string): Promise<import("../entities").MaterialEntity>;
    getMaterialTraceability(id: string): Promise<any>;
    updateMaterial(id: string, dto: Partial<CreateMaterialDto>): Promise<import("../entities").MaterialEntity>;
    updateMaterialQuantity(id: string, body: {
        quantity: number;
        operation: 'add' | 'subtract';
    }): Promise<import("../entities").MaterialEntity>;
    deleteMaterial(id: string): Promise<void>;
}
