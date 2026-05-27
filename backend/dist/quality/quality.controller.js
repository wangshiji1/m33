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
exports.QualityController = void 0;
const common_1 = require("@nestjs/common");
const quality_service_1 = require("./quality.service");
const create_inspection_dto_1 = require("./dto/create-inspection.dto");
let QualityController = class QualityController {
    constructor(qualityService) {
        this.qualityService = qualityService;
    }
    createInspection(dto) {
        return this.qualityService.createInspection(dto);
    }
    getInspections(page, pageSize, batchId, result, inspectionType) {
        return this.qualityService.getInspections(parseInt(page) || 1, parseInt(pageSize) || 20, batchId, result, inspectionType);
    }
    getQualityStatistics() {
        return this.qualityService.getQualityStatistics();
    }
    getFirstPassYield(startDate, endDate) {
        return this.qualityService.getFirstPassYield(startDate, endDate);
    }
    getBatchInspections(batchId) {
        return this.qualityService.getBatchInspections(batchId);
    }
    getInspectionById(id) {
        return this.qualityService.getInspectionById(id);
    }
    updateInspection(id, dto) {
        return this.qualityService.updateInspection(id, dto);
    }
    deleteInspection(id) {
        return this.qualityService.deleteInspection(id);
    }
};
exports.QualityController = QualityController;
__decorate([
    (0, common_1.Post)('inspections'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_inspection_dto_1.CreateInspectionDto]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "createInspection", null);
__decorate([
    (0, common_1.Get)('inspections'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('batchId')),
    __param(3, (0, common_1.Query)('result')),
    __param(4, (0, common_1.Query)('inspectionType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "getInspections", null);
__decorate([
    (0, common_1.Get)('inspections/statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "getQualityStatistics", null);
__decorate([
    (0, common_1.Get)('inspections/fpy'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "getFirstPassYield", null);
__decorate([
    (0, common_1.Get)('inspections/batch/:batchId'),
    __param(0, (0, common_1.Param)('batchId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "getBatchInspections", null);
__decorate([
    (0, common_1.Get)('inspections/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "getInspectionById", null);
__decorate([
    (0, common_1.Put)('inspections/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "updateInspection", null);
__decorate([
    (0, common_1.Delete)('inspections/:id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QualityController.prototype, "deleteInspection", null);
exports.QualityController = QualityController = __decorate([
    (0, common_1.Controller)('quality'),
    __metadata("design:paramtypes", [quality_service_1.QualityService])
], QualityController);
//# sourceMappingURL=quality.controller.js.map