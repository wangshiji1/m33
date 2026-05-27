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
exports.ErpService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../entities");
const erp_dto_1 = require("./dto/erp.dto");
const axios_1 = require("axios");
let ErpService = class ErpService {
    constructor(syncLogRepository, materialRepository, batchRepository, processRecordRepository, qualityInspectionRepository) {
        this.syncLogRepository = syncLogRepository;
        this.materialRepository = materialRepository;
        this.batchRepository = batchRepository;
        this.processRecordRepository = processRecordRepository;
        this.qualityInspectionRepository = qualityInspectionRepository;
        this.erpClients = new Map();
        this.syncConfigs = new Map();
    }
    async configureErp(config) {
        const client = axios_1.default.create({
            baseURL: config.apiUrl,
            headers: {
                'Content-Type': 'application/json',
                ...(config.apiKey && { 'Authorization': `Bearer ${config.apiKey}` }),
                ...(config.username && config.password && {
                    'Authorization': `Basic ${Buffer.from(`${config.username}:${config.password}`).toString('base64')}`
                }),
            },
            timeout: 30000,
        });
        this.erpClients.set(config.erpSystem, client);
        this.syncConfigs.set(config.erpSystem, config);
        return { configured: true };
    }
    async getSyncLogs(page = 1, pageSize = 20, status, direction, entityType) {
        const query = this.syncLogRepository.createQueryBuilder('log')
            .orderBy('log.createdAt', 'DESC');
        if (status) {
            query.andWhere('log.status = :status', { status });
        }
        if (direction) {
            query.andWhere('log.direction = :direction', { direction });
        }
        if (entityType) {
            query.andWhere('log.entityType = :entityType', { entityType });
        }
        const [data, total] = await query
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        return { data, total };
    }
    async getSyncStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayLogs = await this.syncLogRepository.find({
            where: { createdAt: (0, typeorm_2.MoreThan)(today) },
        });
        return {
            todaySyncCount: todayLogs.length,
            todaySuccessCount: todayLogs.filter(l => l.status === 'success').length,
            todayErrorCount: todayLogs.filter(l => l.status === 'failed').length,
            totalRecordsSynced: todayLogs.reduce((sum, l) => sum + l.successCount, 0),
            lastSyncTime: todayLogs.length > 0 ? todayLogs[0].completedAt : null,
        };
    }
    async triggerSync(dto) {
        const log = this.syncLogRepository.create({
            syncType: dto.syncType,
            direction: dto.direction,
            entityType: dto.entityType,
            status: 'processing',
            startedAt: new Date(),
            metadata: {
                filters: dto.filters,
                recordIds: dto.recordIds,
            },
        });
        const savedLog = await this.syncLogRepository.save(log);
        try {
            if (dto.direction === erp_dto_1.SyncDirection.TO_ERP) {
                await this.pushToErp(dto, savedLog);
            }
            else {
                await this.pullFromErp(dto, savedLog);
            }
            savedLog.status = 'success';
            savedLog.completedAt = new Date();
        }
        catch (error) {
            savedLog.status = 'failed';
            savedLog.completedAt = new Date();
            savedLog.errorDetails = savedLog.errorDetails || [];
            savedLog.errorDetails.push({ message: error instanceof Error ? error.message : '同步失败' });
        }
        return this.syncLogRepository.save(savedLog);
    }
    async pushToErp(dto, log) {
        const data = await this.getDataForSync(dto);
        log.totalRecords = data.length;
        log.successCount = 0;
        log.errorCount = 0;
        log.errorDetails = [];
        for (const record of data) {
            try {
                const erpRecord = this.transformToErpFormat(record, dto.entityType);
                const client = this.getErpClient();
                if (client) {
                    await client.post(`/api/${dto.entityType}`, erpRecord);
                }
                log.successCount++;
            }
            catch (error) {
                log.errorCount++;
                log.errorDetails.push({
                    recordId: record.id,
                    message: error instanceof Error ? error.message : '推送失败',
                });
            }
        }
        if (log.errorCount > 0 && log.successCount === 0) {
            throw new Error('所有记录推送失败');
        }
    }
    async pullFromErp(dto, log) {
        const client = this.getErpClient();
        if (!client) {
            throw new common_1.BadRequestException('ERP 系统未配置');
        }
        const response = await client.get(`/api/${dto.entityType}`, {
            params: dto.filters || {},
        });
        const data = response.data.records || response.data || [];
        log.totalRecords = data.length;
        log.successCount = 0;
        log.errorCount = 0;
        log.errorDetails = [];
        for (const record of data) {
            try {
                const mesRecord = this.transformFromErpFormat(record, dto.entityType);
                await this.saveToMes(mesRecord, dto.entityType);
                log.successCount++;
            }
            catch (error) {
                log.errorCount++;
                log.errorDetails.push({
                    recordId: record.id,
                    message: error instanceof Error ? error.message : '拉取失败',
                });
            }
        }
        if (log.errorCount > 0 && log.successCount === 0) {
            throw new Error('所有记录拉取失败');
        }
    }
    async getDataForSync(dto) {
        switch (dto.entityType) {
            case erp_dto_1.EntityType.MATERIAL:
                if (dto.recordIds?.length) {
                    return this.materialRepository.findByIds(dto.recordIds);
                }
                return this.materialRepository.find(dto.filters);
            case erp_dto_1.EntityType.BATCH:
                if (dto.recordIds?.length) {
                    return this.batchRepository.findByIds(dto.recordIds, { relations: ['material'] });
                }
                return this.batchRepository.find({ ...dto.filters, relations: ['material'] });
            case erp_dto_1.EntityType.PROCESS_RECORD:
                if (dto.recordIds?.length) {
                    return this.processRecordRepository.findByIds(dto.recordIds, { relations: ['batch', 'process'] });
                }
                return this.processRecordRepository.find({ ...dto.filters, relations: ['batch', 'process'] });
            case erp_dto_1.EntityType.QUALITY_INSPECTION:
                if (dto.recordIds?.length) {
                    return this.qualityInspectionRepository.findByIds(dto.recordIds, { relations: ['batch'] });
                }
                return this.qualityInspectionRepository.find({ ...dto.filters, relations: ['batch'] });
            default:
                throw new common_1.BadRequestException(`不支持的实体类型: ${dto.entityType}`);
        }
    }
    transformToErpFormat(record, entityType) {
        const base = {
            mesId: record.id,
            updatedAt: record.updatedAt,
        };
        switch (entityType) {
            case erp_dto_1.EntityType.MATERIAL:
                return {
                    ...base,
                    materialCode: record.materialCode,
                    materialName: record.materialName,
                    materialType: record.materialType,
                    quantity: record.quantity,
                    unit: record.unit,
                    supplier: record.supplier,
                    batchNo: record.batchNo,
                };
            case erp_dto_1.EntityType.BATCH:
                return {
                    ...base,
                    batchCode: record.batchCode,
                    productName: record.productName,
                    quantity: record.quantity,
                    unit: record.unit,
                    materialCode: record.material?.materialCode,
                    status: record.status,
                    startTime: record.startTime,
                    endTime: record.endTime,
                };
            case erp_dto_1.EntityType.PROCESS_RECORD:
                return {
                    ...base,
                    batchCode: record.batch?.batchCode,
                    processName: record.processName,
                    equipmentCode: record.equipmentCode,
                    equipmentName: record.equipmentName,
                    operator: record.operator,
                    startTime: record.startTime,
                    endTime: record.endTime,
                    inputQuantity: record.inputQuantity,
                    outputQuantity: record.outputQuantity,
                    defectiveQuantity: record.defectiveQuantity,
                    status: record.status,
                };
            case erp_dto_1.EntityType.QUALITY_INSPECTION:
                return {
                    ...base,
                    batchCode: record.batch?.batchCode,
                    processName: record.processName,
                    inspectionType: record.inspectionType,
                    inspector: record.inspector,
                    inspectionTime: record.inspectionTime,
                    inspectedQuantity: record.inspectedQuantity,
                    qualifiedQuantity: record.qualifiedQuantity,
                    defectiveQuantity: record.defectiveQuantity,
                    result: record.result,
                };
            default:
                return { ...base, ...record };
        }
    }
    transformFromErpFormat(record, entityType) {
        switch (entityType) {
            case erp_dto_1.EntityType.MATERIAL:
                return {
                    materialCode: record.materialCode || record.code,
                    materialName: record.materialName || record.name,
                    materialType: record.materialType || record.type,
                    quantity: record.quantity || 0,
                    unit: record.unit,
                    supplier: record.supplier,
                    batchNo: record.batchNo,
                    status: record.status || 'available',
                };
            case erp_dto_1.EntityType.BATCH:
                return {
                    batchCode: record.batchCode || record.code,
                    productName: record.productName || record.product,
                    quantity: record.quantity || 0,
                    unit: record.unit,
                    status: record.status || 'created',
                    startTime: record.startTime ? new Date(record.startTime) : null,
                    endTime: record.endTime ? new Date(record.endTime) : null,
                };
            default:
                return record;
        }
    }
    async saveToMes(data, entityType) {
        switch (entityType) {
            case erp_dto_1.EntityType.MATERIAL:
                const existingMaterial = await this.materialRepository.findOne({
                    where: { materialCode: data.materialCode },
                });
                if (existingMaterial) {
                    return this.materialRepository.update(existingMaterial.id, data);
                }
                return this.materialRepository.save(this.materialRepository.create(data));
            case erp_dto_1.EntityType.BATCH:
                const existingBatch = await this.batchRepository.findOne({
                    where: { batchCode: data.batchCode },
                });
                if (existingBatch) {
                    return this.batchRepository.update(existingBatch.id, data);
                }
                return this.batchRepository.save(this.batchRepository.create(data));
            default:
                throw new common_1.BadRequestException(`不支持的实体类型: ${entityType}`);
        }
    }
    getErpClient() {
        const defaultSystem = erp_dto_1.ErpSystem.CUSTOM;
        return this.erpClients.get(defaultSystem);
    }
    async receiveErpData(dto) {
        const log = this.syncLogRepository.create({
            syncType: erp_dto_1.SyncType.INCREMENTAL,
            direction: erp_dto_1.SyncDirection.FROM_ERP,
            entityType: dto.entityType,
            status: 'processing',
            startedAt: new Date(),
            totalRecords: dto.records.length,
            syncToken: dto.syncToken,
        });
        const savedLog = await this.syncLogRepository.save(log);
        let successCount = 0;
        let errorCount = 0;
        const errorDetails = [];
        for (const record of dto.records) {
            try {
                const mesRecord = this.transformFromErpFormat(record, dto.entityType);
                await this.saveToMes(mesRecord, dto.entityType);
                successCount++;
            }
            catch (error) {
                errorCount++;
                errorDetails.push({
                    recordId: record.id,
                    message: error instanceof Error ? error.message : '保存失败',
                });
            }
        }
        savedLog.status = errorCount > 0 && successCount === 0 ? 'failed' : 'success';
        savedLog.completedAt = new Date();
        savedLog.successCount = successCount;
        savedLog.errorCount = errorCount;
        savedLog.errorDetails = errorDetails;
        await this.syncLogRepository.save(savedLog);
        return { successCount, errorCount };
    }
    async testConnection(erpSystem) {
        const client = this.erpClients.get(erpSystem);
        if (!client) {
            return { connected: false, message: 'ERP 系统未配置' };
        }
        try {
            await client.get('/api/health');
            return { connected: true };
        }
        catch (error) {
            return { connected: false, message: error instanceof Error ? error.message : '连接失败' };
        }
    }
};
exports.ErpService = ErpService;
exports.ErpService = ErpService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.ErpSyncLogEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.MaterialEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.BatchEntity)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.ProcessRecordEntity)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.QualityInspectionEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ErpService);
//# sourceMappingURL=erp.service.js.map