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
exports.BatchService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../entities");
let BatchService = class BatchService {
    constructor(batchRepository, processRecordRepository, materialRepository, dataSource) {
        this.batchRepository = batchRepository;
        this.processRecordRepository = processRecordRepository;
        this.materialRepository = materialRepository;
        this.dataSource = dataSource;
    }
    async createBatch(dto) {
        const batch = this.batchRepository.create({
            ...dto,
            startTime: dto.startTime ? new Date(dto.startTime) : new Date(),
            status: dto.status || 'created',
        });
        return this.batchRepository.save(batch);
    }
    async getBatches(page = 1, pageSize = 20, status, search) {
        const query = this.batchRepository.createQueryBuilder('batch')
            .leftJoinAndSelect('batch.material', 'material')
            .orderBy('batch.createdAt', 'DESC');
        if (status) {
            query.andWhere('batch.status = :status', { status });
        }
        if (search) {
            query.andWhere('(batch.batchCode LIKE :search OR batch.productName LIKE :search)', {
                search: `%${search}%`,
            });
        }
        const [data, total] = await query
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        return { data, total };
    }
    async getBatchById(id) {
        const batch = await this.batchRepository.findOne({
            where: { id },
            relations: ['material', 'processRecords', 'qualityInspections'],
        });
        if (!batch) {
            throw new common_1.NotFoundException('批次不存在');
        }
        return batch;
    }
    async getBatchByCode(batchCode) {
        const batch = await this.batchRepository.findOne({
            where: { batchCode },
            relations: ['material', 'processRecords', 'qualityInspections'],
        });
        if (!batch) {
            throw new common_1.NotFoundException('批次不存在');
        }
        return batch;
    }
    async updateBatch(id, dto) {
        const updateData = { ...dto };
        if (dto.startTime)
            updateData.startTime = new Date(dto.startTime);
        await this.batchRepository.update(id, updateData);
        return this.getBatchById(id);
    }
    async updateBatchStatus(id, status) {
        const batch = await this.getBatchById(id);
        batch.status = status;
        if (status === 'completed') {
            batch.endTime = new Date();
        }
        else if (status === 'in_progress' && !batch.startTime) {
            batch.startTime = new Date();
        }
        return this.batchRepository.save(batch);
    }
    async deleteBatch(id) {
        const result = await this.batchRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException('批次不存在');
        }
    }
    async getBatchTraceability(batchId) {
        const batch = await this.getBatchById(batchId);
        const processRecords = await this.processRecordRepository.find({
            where: { batchId },
            order: { startTime: 'ASC' },
        });
        return {
            batch: {
                id: batch.id,
                batchCode: batch.batchCode,
                productName: batch.productName,
                quantity: batch.quantity,
                status: batch.status,
                startTime: batch.startTime,
                endTime: batch.endTime,
            },
            material: batch.material ? {
                id: batch.material.id,
                materialCode: batch.material.materialCode,
                materialName: batch.material.materialName,
                supplier: batch.material.supplier,
                batchNo: batch.material.batchNo,
            } : null,
            processFlow: processRecords.map(record => ({
                id: record.id,
                processName: record.processName,
                equipmentCode: record.equipmentCode,
                equipmentName: record.equipmentName,
                operator: record.operator,
                startTime: record.startTime,
                endTime: record.endTime,
                duration: record.duration,
                inputQuantity: record.inputQuantity,
                outputQuantity: record.outputQuantity,
                defectiveQuantity: record.defectiveQuantity,
                status: record.status,
                parameters: record.parameters,
            })),
        };
    }
    async getBatchStatistics() {
        const result = await this.batchRepository
            .createQueryBuilder('batch')
            .select('batch.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('batch.status')
            .getRawMany();
        return result.reduce((acc, item) => {
            acc[item.status] = parseInt(item.count);
            return acc;
        }, {});
    }
    async splitBatch(dto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const sourceBatch = await queryRunner.manager.findOne(entities_1.BatchEntity, {
                where: { id: dto.sourceBatchId },
                relations: ['material'],
            });
            if (!sourceBatch) {
                throw new common_1.NotFoundException('源批次不存在');
            }
            const totalTargetQuantity = dto.targetBatches.reduce((sum, item) => sum + item.quantity, 0);
            if (Math.abs(totalTargetQuantity - sourceBatch.quantity) > 0.0001) {
                throw new common_1.BadRequestException('拆分后批次总数量必须等于源批次数量');
            }
            const existingCodes = await queryRunner.manager.findOne(entities_1.BatchEntity, {
                where: dto.targetBatches.map(item => ({ batchCode: item.batchCode })),
            });
            if (existingCodes) {
                throw new common_1.BadRequestException('目标批次编码已存在');
            }
            const newBatches = [];
            for (const target of dto.targetBatches) {
                const newBatch = queryRunner.manager.create(entities_1.BatchEntity, {
                    batchCode: target.batchCode,
                    productName: sourceBatch.productName,
                    quantity: target.quantity,
                    unit: sourceBatch.unit,
                    materialId: sourceBatch.materialId,
                    status: 'created',
                    startTime: sourceBatch.startTime,
                    operator: sourceBatch.operator,
                    customFields: sourceBatch.customFields,
                });
                newBatches.push(await queryRunner.manager.save(newBatch));
            }
            await queryRunner.manager.delete(entities_1.BatchEntity, sourceBatch.id);
            await queryRunner.commitTransaction();
            return newBatches;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async mergeBatch(dto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const existingBatch = await queryRunner.manager.findOne(entities_1.BatchEntity, {
                where: { batchCode: dto.targetBatchCode },
            });
            if (existingBatch) {
                throw new common_1.BadRequestException('目标批次编码已存在');
            }
            const sourceBatches = await queryRunner.manager.findByIds(entities_1.BatchEntity, dto.sourceBatchIds, {
                relations: ['material'],
            });
            if (sourceBatches.length !== dto.sourceBatchIds.length) {
                throw new common_1.NotFoundException('部分源批次不存在');
            }
            const materialIds = new Set(sourceBatches.map(b => b.materialId));
            if (materialIds.size > 1) {
                throw new common_1.BadRequestException('合并批次必须使用同一物料');
            }
            const totalQuantity = sourceBatches.reduce((sum, batch) => sum + batch.quantity, 0);
            const materialId = sourceBatches[0].materialId;
            const unit = sourceBatches[0].unit;
            const mergedBatch = queryRunner.manager.create(entities_1.BatchEntity, {
                batchCode: dto.targetBatchCode,
                productName: dto.productName,
                quantity: totalQuantity,
                unit,
                materialId,
                status: 'created',
                startTime: new Date(),
            });
            const result = await queryRunner.manager.save(mergedBatch);
            await queryRunner.manager.delete(entities_1.BatchEntity, dto.sourceBatchIds);
            await queryRunner.commitTransaction();
            return result;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
};
exports.BatchService = BatchService;
exports.BatchService = BatchService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.BatchEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.ProcessRecordEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.MaterialEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], BatchService);
//# sourceMappingURL=batch.service.js.map