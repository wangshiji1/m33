import { Repository } from 'typeorm';
import { MaterialEntity, BatchEntity } from '../entities';
import { CreateMaterialDto } from './dto/create-material.dto';
export declare class MaterialService {
    private materialRepository;
    private batchRepository;
    constructor(materialRepository: Repository<MaterialEntity>, batchRepository: Repository<BatchEntity>);
    createMaterial(dto: CreateMaterialDto): Promise<MaterialEntity>;
    getMaterials(page?: number, pageSize?: number, materialType?: string, status?: string, search?: string): Promise<{
        data: MaterialEntity[];
        total: number;
    }>;
    getMaterialById(id: string): Promise<MaterialEntity>;
    getMaterialByCode(materialCode: string): Promise<MaterialEntity>;
    updateMaterial(id: string, dto: Partial<CreateMaterialDto>): Promise<MaterialEntity>;
    deleteMaterial(id: string): Promise<void>;
    getMaterialTraceability(materialId: string): Promise<any>;
    updateMaterialQuantity(id: string, quantity: number, operation: 'add' | 'subtract'): Promise<MaterialEntity>;
}
