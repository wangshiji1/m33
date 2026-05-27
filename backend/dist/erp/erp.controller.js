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
exports.ErpController = void 0;
const common_1 = require("@nestjs/common");
const erp_service_1 = require("./erp.service");
const erp_dto_1 = require("./dto/erp.dto");
let ErpController = class ErpController {
    constructor(erpService) {
        this.erpService = erpService;
    }
    configureErp(config) {
        return this.erpService.configureErp(config);
    }
    getSyncLogs(page, pageSize, status, direction, entityType) {
        return this.erpService.getSyncLogs(parseInt(page) || 1, parseInt(pageSize) || 20, status, direction, entityType);
    }
    getSyncStats() {
        return this.erpService.getSyncStats();
    }
    triggerSync(dto) {
        return this.erpService.triggerSync(dto);
    }
    receiveErpData(dto) {
        return this.erpService.receiveErpData(dto);
    }
    testConnection(erpSystem) {
        return this.erpService.testConnection(erpSystem);
    }
};
exports.ErpController = ErpController;
__decorate([
    (0, common_1.Post)('configure'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [erp_dto_1.ErpSyncConfigDto]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "configureErp", null);
__decorate([
    (0, common_1.Get)('logs'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('direction')),
    __param(4, (0, common_1.Query)('entityType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getSyncLogs", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "getSyncStats", null);
__decorate([
    (0, common_1.Post)('sync'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [erp_dto_1.TriggerSyncDto]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "triggerSync", null);
__decorate([
    (0, common_1.Post)('receive'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [erp_dto_1.ErpDataDto]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "receiveErpData", null);
__decorate([
    (0, common_1.Get)('test-connection'),
    __param(0, (0, common_1.Query)('erpSystem')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ErpController.prototype, "testConnection", null);
exports.ErpController = ErpController = __decorate([
    (0, common_1.Controller)('erp'),
    __metadata("design:paramtypes", [erp_service_1.ErpService])
], ErpController);
//# sourceMappingURL=erp.controller.js.map