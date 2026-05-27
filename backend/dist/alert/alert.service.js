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
exports.AlertService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../entities");
const alert_dto_1 = require("./dto/alert.dto");
let AlertService = class AlertService {
    constructor(alertRepository, batchRepository, materialRepository, processRecordRepository) {
        this.alertRepository = alertRepository;
        this.batchRepository = batchRepository;
        this.materialRepository = materialRepository;
        this.processRecordRepository = processRecordRepository;
    }
    async createAlert(dto) {
        const alert = this.alertRepository.create({
            ...dto,
            status: alert_dto_1.AlertStatus.PENDING,
        });
        return this.alertRepository.save(alert);
    }
    async getAlerts(page = 1, pageSize = 20, status, severity, alertType) {
        const query = this.alertRepository.createQueryBuilder('alert')
            .leftJoinAndSelect('alert.batch', 'batch')
            .leftJoinAndSelect('alert.material', 'material')
            .orderBy('alert.createdAt', 'DESC');
        if (status) {
            query.andWhere('alert.status = :status', { status });
        }
        if (severity) {
            query.andWhere('alert.severity = :severity', { severity });
        }
        if (alertType) {
            query.andWhere('alert.alertType = :alertType', { alertType });
        }
        const [data, total] = await query
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        return { data, total };
    }
    async getAlertById(id) {
        const alert = await this.alertRepository.findOne({
            where: { id },
            relations: ['batch', 'material'],
        });
        if (!alert) {
            throw new common_1.NotFoundException('预警不存在');
        }
        return alert;
    }
    async updateAlert(id, dto) {
        const alert = await this.getAlertById(id);
        const updateData = { ...dto };
        if (dto.status === alert_dto_1.AlertStatus.RESOLVED) {
            updateData.resolvedAt = new Date();
        }
        await this.alertRepository.update(id, updateData);
        return this.getAlertById(id);
    }
    async deleteAlert(id) {
        const result = await this.alertRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException('预警不存在');
        }
    }
    async getAlertStats() {
        const statusStats = await this.alertRepository
            .createQueryBuilder('alert')
            .select('alert.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('alert.status')
            .getRawMany();
        const severityStats = await this.alertRepository
            .createQueryBuilder('alert')
            .select('alert.severity', 'severity')
            .addSelect('COUNT(*)', 'count')
            .where('alert.status != :status', { status: alert_dto_1.AlertStatus.RESOLVED })
            .groupBy('alert.severity')
            .getRawMany();
        const typeStats = await this.alertRepository
            .createQueryBuilder('alert')
            .select('alert.alertType', 'alertType')
            .addSelect('COUNT(*)', 'count')
            .where('alert.status != :status', { status: alert_dto_1.AlertStatus.RESOLVED })
            .groupBy('alert.alertType')
            .getRawMany();
        return {
            total: await this.alertRepository.count(),
            pending: await this.alertRepository.count({ where: { status: alert_dto_1.AlertStatus.PENDING } }),
            acknowledged: await this.alertRepository.count({ where: { status: alert_dto_1.AlertStatus.ACKNOWLEDGED } }),
            resolved: await this.alertRepository.count({ where: { status: alert_dto_1.AlertStatus.RESOLVED } }),
            statusStats,
            severityStats,
            typeStats,
        };
    }
    async detectBatchTimeouts() {
        const now = new Date();
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const batches = await this.batchRepository.find({
            where: {
                status: 'in_progress',
                startTime: (0, typeorm_2.LessThan)(twentyFourHoursAgo),
            },
            relations: ['material'],
        });
        const newAlerts = [];
        for (const batch of batches) {
            const existingAlert = await this.alertRepository.findOne({
                where: {
                    batchId: batch.id,
                    alertType: alert_dto_1.AlertType.BATCH_TIMEOUT,
                    status: (0, typeorm_2.Not)(alert_dto_1.AlertStatus.RESOLVED),
                },
            });
            if (!existingAlert) {
                const durationHours = (now.getTime() - batch.startTime.getTime()) / (1000 * 60 * 60);
                const severity = durationHours > 72 ? alert_dto_1.AlertSeverity.CRITICAL :
                    durationHours > 48 ? alert_dto_1.AlertSeverity.HIGH :
                        durationHours > 24 ? alert_dto_1.AlertSeverity.MEDIUM : alert_dto_1.AlertSeverity.LOW;
                const alert = await this.createAlert({
                    alertType: alert_dto_1.AlertType.BATCH_TIMEOUT,
                    severity,
                    title: `批次 ${batch.batchCode} 生产超时`,
                    description: `批次已生产 ${Math.round(durationHours)} 小时，超过预期生产时间`,
                    batchId: batch.id,
                    details: {
                        batchCode: batch.batchCode,
                        productName: batch.productName,
                        startTime: batch.startTime,
                        durationHours: Math.round(durationHours),
                        expectedDurationHours: 24,
                    },
                });
                newAlerts.push(alert);
            }
        }
        return newAlerts;
    }
    async detectMaterialShortages() {
        const materials = await this.materialRepository.find({
            where: {
                status: 'available',
                quantity: (0, typeorm_2.Raw)(alias => `${alias} < 10`),
            },
        });
        const newAlerts = [];
        for (const material of materials) {
            const existingAlert = await this.alertRepository.findOne({
                where: {
                    materialId: material.id,
                    alertType: alert_dto_1.AlertType.MATERIAL_SHORTAGE,
                    status: (0, typeorm_2.Not)(alert_dto_1.AlertStatus.RESOLVED),
                },
            });
            if (!existingAlert) {
                const severity = material.quantity < 1 ? alert_dto_1.AlertSeverity.CRITICAL :
                    material.quantity < 5 ? alert_dto_1.AlertSeverity.HIGH :
                        alert_dto_1.AlertSeverity.MEDIUM;
                const alert = await this.createAlert({
                    alertType: alert_dto_1.AlertType.MATERIAL_SHORTAGE,
                    severity,
                    title: `物料 ${material.materialName} 库存不足`,
                    description: `当前库存：${material.quantity} ${material.unit || ''}`,
                    materialId: material.id,
                    details: {
                        materialCode: material.materialCode,
                        materialName: material.materialName,
                        currentQuantity: material.quantity,
                        unit: material.unit,
                        threshold: 10,
                    },
                });
                newAlerts.push(alert);
            }
        }
        return newAlerts;
    }
    async detectAllAnomalies() {
        const batchTimeouts = await this.detectBatchTimeouts();
        const materialShortages = await this.detectMaterialShortages();
        return { batchTimeouts, materialShortages };
    }
    async batchAcknowledge(alertIds, userId) {
        await this.alertRepository.update({ id: In(alertIds) }, { status: alert_dto_1.AlertStatus.ACKNOWLEDGED });
    }
    async batchResolve(alertIds, userId, note) {
        await this.alertRepository.update({ id: In(alertIds) }, {
            status: alert_dto_1.AlertStatus.RESOLVED,
            resolvedAt: new Date(),
            resolvedBy: userId,
            resolutionNote: note,
        });
    }
};
exports.AlertService = AlertService;
exports.AlertService = AlertService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.AlertEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.BatchEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.MaterialEntity)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.ProcessRecordEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AlertService);
function In(ids) {
    return (0, typeorm_2.Raw)(alias => `${alias} IN (:...ids)`, { ids });
}
//# sourceMappingURL=alert.service.js.map