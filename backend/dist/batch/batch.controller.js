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
exports.BatchController = void 0;
const common_1 = require("@nestjs/common");
const batch_service_1 = require("./batch.service");
const create_batch_dto_1 = require("./dto/create-batch.dto");
const split_batch_dto_1 = require("./dto/split-batch.dto");
let BatchController = class BatchController {
    constructor(batchService) {
        this.batchService = batchService;
    }
    createBatch(dto) {
        return this.batchService.createBatch(dto);
    }
    getBatches(page, pageSize, status, search) {
        return this.batchService.getBatches(parseInt(page) || 1, parseInt(pageSize) || 20, status, search);
    }
    getBatchStatistics() {
        return this.batchService.getBatchStatistics();
    }
    getBatchById(id) {
        return this.batchService.getBatchById(id);
    }
    getBatchByCode(batchCode) {
        return this.batchService.getBatchByCode(batchCode);
    }
    getBatchTraceability(id) {
        return this.batchService.getBatchTraceability(id);
    }
    updateBatch(id, dto) {
        return this.batchService.updateBatch(id, dto);
    }
    updateBatchStatus(id, body) {
        return this.batchService.updateBatchStatus(id, body.status);
    }
    deleteBatch(id) {
        return this.batchService.deleteBatch(id);
    }
    splitBatch(dto) {
        return this.batchService.splitBatch(dto);
    }
    mergeBatch(dto) {
        return this.batchService.mergeBatch(dto);
    }
};
exports.BatchController = BatchController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_batch_dto_1.CreateBatchDto]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "createBatch", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "getBatches", null);
__decorate([
    (0, common_1.Get)('statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "getBatchStatistics", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "getBatchById", null);
__decorate([
    (0, common_1.Get)('code/:batchCode'),
    __param(0, (0, common_1.Param)('batchCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "getBatchByCode", null);
__decorate([
    (0, common_1.Get)(':id/traceability'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "getBatchTraceability", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "updateBatch", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "updateBatchStatus", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "deleteBatch", null);
__decorate([
    (0, common_1.Post)('split'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [split_batch_dto_1.SplitBatchDto]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "splitBatch", null);
__decorate([
    (0, common_1.Post)('merge'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [split_batch_dto_1.MergeBatchDto]),
    __metadata("design:returntype", void 0)
], BatchController.prototype, "mergeBatch", null);
exports.BatchController = BatchController = __decorate([
    (0, common_1.Controller)('batches'),
    __metadata("design:paramtypes", [batch_service_1.BatchService])
], BatchController);
//# sourceMappingURL=batch.controller.js.map