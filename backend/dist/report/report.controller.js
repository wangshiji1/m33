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
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const common_1 = require("@nestjs/common");
const express_1 = require("express");
const report_service_1 = require("./report.service");
const common_2 = require("@nestjs/common");
let ReportController = class ReportController {
    constructor(reportService) {
        this.reportService = reportService;
    }
    async generateProductionReport(startDate, endDate, format = 'excel', res) {
        try {
            const buffer = await this.reportService.generateProductionReport(startDate, endDate, format);
            const fileName = `生产报表_${startDate}_${endDate}.xlsx`;
            res.set({
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="${encodeURIComponent(fileName)}"`,
            });
            res.send(buffer);
        }
        catch (error) {
            res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json({ message: '生成报表失败', error: error.message });
        }
    }
    async generateBatchReport(batchId, res) {
        try {
            const buffer = await this.reportService.generateBatchReport(batchId);
            const fileName = `批次追溯报告_${batchId}.xlsx`;
            res.set({
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="${encodeURIComponent(fileName)}"`,
            });
            res.send(buffer);
        }
        catch (error) {
            res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json({ message: '生成报表失败', error: error.message });
        }
    }
    async getProductionTaktAnalysis(startDate, endDate) {
        try {
            return await this.reportService.getProductionTaktAnalysis(startDate, endDate);
        }
        catch (error) {
            throw new common_2.HttpException('获取生产节拍分析失败', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async getProcessTrendAnalysis(processId, days) {
        try {
            const daysNum = days ? parseInt(days) : 30;
            return await this.reportService.getProcessTrendAnalysis(processId, daysNum);
        }
        catch (error) {
            throw new common_2.HttpException('获取工序趋势分析失败', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
};
exports.ReportController = ReportController;
__decorate([
    (0, common_1.Get)('production'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __param(2, (0, common_1.Query)('format')),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, typeof (_a = typeof express_1.Response !== "undefined" && express_1.Response) === "function" ? _a : Object]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "generateProductionReport", null);
__decorate([
    (0, common_1.Get)('batch/:batchId'),
    __param(0, (0, common_1.Param)('batchId')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, typeof (_b = typeof express_1.Response !== "undefined" && express_1.Response) === "function" ? _b : Object]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "generateBatchReport", null);
__decorate([
    (0, common_1.Get)('takt-analysis'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getProductionTaktAnalysis", null);
__decorate([
    (0, common_1.Get)('process-trend'),
    __param(0, (0, common_1.Query)('processId')),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getProcessTrendAnalysis", null);
exports.ReportController = ReportController = __decorate([
    (0, common_1.Controller)('reports'),
    __metadata("design:paramtypes", [report_service_1.ReportService])
], ReportController);
//# sourceMappingURL=report.controller.js.map