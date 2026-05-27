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
exports.QualityService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../entities");
let QualityService = class QualityService {
    constructor(inspectionRepository) {
        this.inspectionRepository = inspectionRepository;
    }
    async createInspection(dto) {
        const inspection = this.inspectionRepository.create({
            ...dto,
            inspectionTime: new Date(dto.inspectionTime),
            result: dto.result || 'pending',
        });
        return this.inspectionRepository.save(inspection);
    }
    async getInspections(page = 1, pageSize = 20, batchId, result, inspectionType) {
        const query = this.inspectionRepository.createQueryBuilder('inspection')
            .leftJoinAndSelect('inspection.batch', 'batch')
            .orderBy('inspection.inspectionTime', 'DESC');
        if (batchId) {
            query.andWhere('inspection.batchId = :batchId', { batchId });
        }
        if (result) {
            query.andWhere('inspection.result = :result', { result });
        }
        if (inspectionType) {
            query.andWhere('inspection.inspectionType = :inspectionType', { inspectionType });
        }
        const [data, total] = await query
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        return { data, total };
    }
    async getInspectionById(id) {
        const inspection = await this.inspectionRepository.findOne({
            where: { id },
            relations: ['batch'],
        });
        if (!inspection) {
            throw new common_1.NotFoundException('质检记录不存在');
        }
        return inspection;
    }
    async updateInspection(id, dto) {
        const updateData = { ...dto };
        if (dto.inspectionTime)
            updateData.inspectionTime = new Date(dto.inspectionTime);
        await this.inspectionRepository.update(id, updateData);
        return this.getInspectionById(id);
    }
    async deleteInspection(id) {
        const result = await this.inspectionRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException('质检记录不存在');
        }
    }
    async getQualityStatistics() {
        const result = await this.inspectionRepository
            .createQueryBuilder('inspection')
            .select('inspection.result', 'result')
            .addSelect('COUNT(*)', 'count')
            .groupBy('inspection.result')
            .getRawMany();
        return result.reduce((acc, item) => {
            acc[item.result] = parseInt(item.count);
            return acc;
        }, {});
    }
    async getFirstPassYield(startDate, endDate) {
        const query = this.inspectionRepository.createQueryBuilder('inspection');
        if (startDate) {
            query.andWhere('inspection.inspectionTime >= :startDate', { startDate: new Date(startDate) });
        }
        if (endDate) {
            query.andWhere('inspection.inspectionTime <= :endDate', { endDate: new Date(endDate) });
        }
        const inspections = await query.getMany();
        if (inspections.length === 0)
            return 100;
        const totalQuantity = inspections.reduce((sum, i) => sum + (i.inspectedQuantity || 0), 0);
        const qualifiedQuantity = inspections.reduce((sum, i) => sum + (i.qualifiedQuantity || 0), 0);
        return totalQuantity > 0 ? Math.round((qualifiedQuantity / totalQuantity) * 10000) / 100 : 0;
    }
    async getBatchInspections(batchId) {
        return this.inspectionRepository.find({
            where: { batchId },
            order: { inspectionTime: 'ASC' },
        });
    }
};
exports.QualityService = QualityService;
exports.QualityService = QualityService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.QualityInspectionEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], QualityService);
//# sourceMappingURL=quality.service.js.map