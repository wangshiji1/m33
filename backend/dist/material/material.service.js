"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaterialService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../entities");
let MaterialService = class MaterialService {
    constructor(materialRepository, batchRepository) {
        this.materialRepository = materialRepository;
        this.batchRepository = batchRepository;
    }
    async createMaterial(dto) {
        const material = this.materialRepository.create({
            ...dto,
            productionDate: dto.productionDate ? new Date(dto.productionDate) : null,
            expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
            status: dto.status || 'available',
        });
        return this.materialRepository.save(material);
    }
    async getMaterials(page = 1, pageSize = 20, materialType, status, search) {
        const query = this.materialRepository.createQueryBuilder('material')
            .orderBy('material.createdAt', 'DESC');
        if (materialType) {
            query.andWhere('material.materialType = :materialType', { materialType });
        }
        if (status) {
            query.andWhere('material.status = :status', { status });
        }
        if (search) {
            query.andWhere('(material.materialCode LIKE :search OR material.materialName LIKE :search)', {
                search: `%${search}%`,
            });
        }
        const [data, total] = await query
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        return { data, total };
    }
    async getMaterialById(id) {
        const material = await this.materialRepository.findOne({
            where: { id },
            relations: ['batches'],
        });
        if (!material) {
            throw new common_1.NotFoundException('物料不存在');
        }
        return material;
    }
    async getMaterialByCode(materialCode) {
        const material = await this.materialRepository.findOne({
            where: { materialCode },
            relations: ['batches'],
        });
        if (!material) {
            throw new common_1.NotFoundException('物料不存在');
        }
        return material;
    }
    async updateMaterial(id, dto) {
        const updateData = { ...dto };
        if (dto.productionDate)
            updateData.productionDate = new Date(dto.productionDate);
        if (dto.expiryDate)
            updateData.expiryDate = new Date(dto.expiryDate);
        await this.materialRepository.update(id, updateData);
        return this.getMaterialById(id);
    }
    async deleteMaterial(id) {
        const result = await this.materialRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException('物料不存在');
        }
    }
    async getMaterialTraceability(materialId) {
        const material = await this.getMaterialById(materialId);
        const batches = await this.batchRepository.find({
            where: { materialId },
            relations: ['processRecords', 'qualityInspections'],
            order: { createdAt: 'DESC' },
        });
        return {
            material: {
                id: material.id,
                materialCode: material.materialCode,
                materialName: material.materialName,
                materialType: material.materialType,
                specification: material.specification,
                quantity: material.quantity,
                supplier: material.supplier,
                batchNo: material.batchNo,
                productionDate: material.productionDate,
                status: material.status,
            },
            usedInBatches: batches.map(batch => ({
                id: batch.id,
                batchCode: batch.batchCode,
                productName: batch.productName,
                quantity: batch.quantity,
                status: batch.status,
                startTime: batch.startTime,
                endTime: batch.endTime,
                processCount: batch.processRecords?.length || 0,
                qualityCount: batch.qualityInspections?.length || 0,
            })),
        };
    }
    async updateMaterialQuantity(id, quantity, operation) {
        const material = await this.getMaterialById(id);
        if (operation === 'add') {
            material.quantity = Number(material.quantity) + quantity;
        }
        else {
            if (Number(material.quantity) < quantity) {
                throw new Error('库存不足');
            }
            material.quantity = Number(material.quantity) - quantity;
        }
        return this.materialRepository.save(material);
    }
};
exports.MaterialService = MaterialService;
exports.MaterialService = MaterialService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.MaterialEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.BatchEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], MaterialService);
//# sourceMappingURL=material.service.js.map