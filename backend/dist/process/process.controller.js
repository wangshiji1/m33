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
exports.ProcessController = void 0;
const common_1 = require("@nestjs/common");
const process_service_1 = require("./process.service");
const create_process_dto_1 = require("./dto/create-process.dto");
const create_process_record_dto_1 = require("./dto/create-process-record.dto");
const offline_sync_dto_1 = require("./dto/offline-sync.dto");
let ProcessController = class ProcessController {
    constructor(processService) {
        this.processService = processService;
    }
    createProcess(dto) {
        return this.processService.createProcess(dto);
    }
    getAllProcesses() {
        return this.processService.getAllProcesses();
    }
    getProcessById(id) {
        return this.processService.getProcessById(id);
    }
    updateProcess(id, dto) {
        return this.processService.updateProcess(id, dto);
    }
    deleteProcess(id) {
        return this.processService.deleteProcess(id);
    }
    createProcessRecord(dto) {
        return this.processService.createProcessRecord(dto);
    }
    getProcessRecords(page, pageSize, batchId, processId) {
        return this.processService.getProcessRecords(parseInt(page) || 1, parseInt(pageSize) || 20, batchId, processId);
    }
    getProcessRecordById(id) {
        return this.processService.getProcessRecordById(id);
    }
    updateProcessRecord(id, dto) {
        return this.processService.updateProcessRecord(id, dto);
    }
    syncOfflineRecords(dto) {
        return this.processService.syncOfflineRecords(dto);
    }
    getProcessRecordsByBatchId(batchId) {
        return this.processService.getProcessRecordsByBatchId(batchId);
    }
};
exports.ProcessController = ProcessController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_process_dto_1.CreateProcessDto]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "createProcess", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "getAllProcesses", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "getProcessById", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "updateProcess", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "deleteProcess", null);
__decorate([
    (0, common_1.Post)('records'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_process_record_dto_1.CreateProcessRecordDto]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "createProcessRecord", null);
__decorate([
    (0, common_1.Get)('records/list'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('batchId')),
    __param(3, (0, common_1.Query)('processId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "getProcessRecords", null);
__decorate([
    (0, common_1.Get)('records/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "getProcessRecordById", null);
__decorate([
    (0, common_1.Put)('records/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "updateProcessRecord", null);
__decorate([
    (0, common_1.Post)('sync/offline'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [offline_sync_dto_1.OfflineSyncDto]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "syncOfflineRecords", null);
__decorate([
    (0, common_1.Get)('records/batch/:batchId'),
    __param(0, (0, common_1.Param)('batchId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProcessController.prototype, "getProcessRecordsByBatchId", null);
exports.ProcessController = ProcessController = __decorate([
    (0, common_1.Controller)('processes'),
    __metadata("design:paramtypes", [process_service_1.ProcessService])
], ProcessController);
//# sourceMappingURL=process.controller.js.map