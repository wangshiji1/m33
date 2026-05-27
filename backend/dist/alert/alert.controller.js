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
exports.AlertController = void 0;
const common_1 = require("@nestjs/common");
const alert_service_1 = require("./alert.service");
const alert_dto_1 = require("./dto/alert.dto");
let AlertController = class AlertController {
    constructor(alertService) {
        this.alertService = alertService;
    }
    createAlert(dto) {
        return this.alertService.createAlert(dto);
    }
    getAlerts(page, pageSize, status, severity, alertType) {
        return this.alertService.getAlerts(parseInt(page) || 1, parseInt(pageSize) || 20, status, severity, alertType);
    }
    getAlertStats() {
        return this.alertService.getAlertStats();
    }
    getAlertById(id) {
        return this.alertService.getAlertById(id);
    }
    updateAlert(id, dto) {
        return this.alertService.updateAlert(id, dto);
    }
    deleteAlert(id) {
        return this.alertService.deleteAlert(id);
    }
    detectBatchTimeouts() {
        return this.alertService.detectBatchTimeouts();
    }
    detectMaterialShortages() {
        return this.alertService.detectMaterialShortages();
    }
    detectAllAnomalies() {
        return this.alertService.detectAllAnomalies();
    }
    batchAcknowledge(body) {
        return this.alertService.batchAcknowledge(body.alertIds, body.userId);
    }
    batchResolve(body) {
        return this.alertService.batchResolve(body.alertIds, body.userId, body.note);
    }
};
exports.AlertController = AlertController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [alert_dto_1.CreateAlertDto]),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "createAlert", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('severity')),
    __param(4, (0, common_1.Query)('alertType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "getAlerts", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "getAlertStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "getAlertById", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, alert_dto_1.UpdateAlertDto]),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "updateAlert", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "deleteAlert", null);
__decorate([
    (0, common_1.Post)('detect/batch-timeouts'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "detectBatchTimeouts", null);
__decorate([
    (0, common_1.Post)('detect/material-shortages'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "detectMaterialShortages", null);
__decorate([
    (0, common_1.Post)('detect/all'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "detectAllAnomalies", null);
__decorate([
    (0, common_1.Post)('batch/acknowledge'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "batchAcknowledge", null);
__decorate([
    (0, common_1.Post)('batch/resolve'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AlertController.prototype, "batchResolve", null);
exports.AlertController = AlertController = __decorate([
    (0, common_1.Controller)('alerts'),
    __metadata("design:paramtypes", [alert_service_1.AlertService])
], AlertController);
//# sourceMappingURL=alert.controller.js.map