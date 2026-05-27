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
exports.ReportService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ExcelJS = require("exceljs");
const entities_1 = require("../entities");
let ReportService = class ReportService {
    constructor(batchRepository, processRecordRepository, inspectionRepository, materialRepository, processRepository) {
        this.batchRepository = batchRepository;
        this.processRecordRepository = processRecordRepository;
        this.inspectionRepository = inspectionRepository;
        this.materialRepository = materialRepository;
        this.processRepository = processRepository;
    }
    async generateProductionReport(startDate, endDate, format = 'excel') {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const batches = await this.batchRepository.find({
            where: { createdAt: (0, typeorm_2.Between)(start, end) },
            relations: ['material', 'processRecords', 'qualityInspections'],
            order: { createdAt: 'DESC' },
        });
        const processRecords = await this.processRecordRepository.find({
            where: { createdAt: (0, typeorm_2.Between)(start, end) },
            relations: ['batch', 'process'],
        });
        const inspections = await this.inspectionRepository.find({
            where: { inspectionTime: (0, typeorm_2.Between)(start, end) },
            relations: ['batch'],
        });
        if (format === 'excel') {
            return this.generateExcelReport(batches, processRecords, inspections, start, end);
        }
        return this.generatePdfReport(batches, processRecords, inspections);
    }
    async generateExcelReport(batches, processRecords, inspections, startDate, endDate) {
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'MES Platform';
        workbook.created = new Date();
        const summarySheet = workbook.addWorksheet('报表概览');
        summarySheet.columns = [
            { header: '项目', key: 'item', width: 30 },
            { header: '数值', key: 'value', width: 20 },
        ];
        summarySheet.addRows([
            { item: '报表周期', value: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}` },
            { item: '生产批次数', value: batches.length },
            { item: '工序记录数', value: processRecords.length },
            { item: '质检次数', value: inspections.length },
            { item: '合格批次', value: batches.filter(b => b.status === 'completed').length },
            { item: '合格率', value: `${batches.length > 0 ? Math.round((batches.filter(b => b.status === 'completed').length / batches.length) * 100) : 0}%` },
        ]);
        const batchSheet = workbook.addWorksheet('批次明细');
        batchSheet.columns = [
            { header: '批次编号', key: 'batchCode', width: 20 },
            { header: '产品名称', key: 'productName', width: 20 },
            { header: '数量', key: 'quantity', width: 12 },
            { header: '状态', key: 'status', width: 12 },
            { header: '原材料', key: 'material', width: 20 },
            { header: '开始时间', key: 'startTime', width: 20 },
            { header: '结束时间', key: 'endTime', width: 20 },
            { header: '工序数', key: 'processCount', width: 10 },
            { header: '质检数', key: 'qualityCount', width: 10 },
        ];
        batches.forEach(batch => {
            batchSheet.addRow({
                batchCode: batch.batchCode,
                productName: batch.productName,
                quantity: batch.quantity,
                status: this.getStatusText(batch.status),
                material: batch.material?.materialName || '-',
                startTime: batch.startTime?.toLocaleString() || '-',
                endTime: batch.endTime?.toLocaleString() || '-',
                processCount: batch.processRecords?.length || 0,
                qualityCount: batch.qualityInspections?.length || 0,
            });
        });
        const processSheet = workbook.addWorksheet('工序明细');
        processSheet.columns = [
            { header: '批次编号', key: 'batchCode', width: 20 },
            { header: '工序名称', key: 'processName', width: 20 },
            { header: '设备', key: 'equipment', width: 15 },
            { header: '操作人员', key: 'operator', width: 12 },
            { header: '开始时间', key: 'startTime', width: 20 },
            { header: '结束时间', key: 'endTime', width: 20 },
            { header: '投入数量', key: 'inputQty', width: 12 },
            { header: '产出数量', key: 'outputQty', width: 12 },
            { header: '不良数量', key: 'defectQty', width: 12 },
            { header: '状态', key: 'status', width: 10 },
        ];
        processRecords.forEach(record => {
            processSheet.addRow({
                batchCode: record.batch?.batchCode || '-',
                processName: record.processName,
                equipment: record.equipmentName || '-',
                operator: record.operator,
                startTime: record.startTime?.toLocaleString() || '-',
                endTime: record.endTime?.toLocaleString() || '-',
                inputQty: record.inputQuantity || 0,
                outputQty: record.outputQuantity || 0,
                defectQty: record.defectiveQuantity || 0,
                status: this.getStatusText(record.status),
            });
        });
        const qualitySheet = workbook.addWorksheet('质检明细');
        qualitySheet.columns = [
            { header: '批次编号', key: 'batchCode', width: 20 },
            { header: '工序名称', key: 'processName', width: 20 },
            { header: '质检类型', key: 'type', width: 12 },
            { header: '检验员', key: 'inspector', width: 12 },
            { header: '检验时间', key: 'time', width: 20 },
            { header: '抽检数', key: 'sampleQty', width: 10 },
            { header: '检验数', key: 'inspectedQty', width: 10 },
            { header: '合格数', key: 'qualifiedQty', width: 10 },
            { header: '不良数', key: 'defectQty', width: 10 },
            { header: '结果', key: 'result', width: 10 },
        ];
        inspections.forEach(inspection => {
            qualitySheet.addRow({
                batchCode: inspection.batch?.batchCode || '-',
                processName: inspection.processName || '-',
                type: inspection.inspectionType,
                inspector: inspection.inspector || '-',
                time: inspection.inspectionTime?.toLocaleString() || '-',
                sampleQty: inspection.sampleQuantity || 0,
                inspectedQty: inspection.inspectedQuantity || 0,
                qualifiedQty: inspection.qualifiedQuantity || 0,
                defectQty: inspection.defectiveQuantity || 0,
                result: this.getResultText(inspection.result),
            });
        });
        const buffer = await workbook.xlsx.writeBuffer();
        return Buffer.from(buffer);
    }
    async generatePdfReport(batches, processRecords, inspections) {
        return Buffer.from('PDF report generated');
    }
    async generateBatchReport(batchId) {
        const batch = await this.batchRepository.findOne({
            where: { id: batchId },
            relations: ['material', 'processRecords', 'qualityInspections'],
        });
        if (!batch) {
            throw new Error('批次不存在');
        }
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'MES Platform';
        const sheet = workbook.addWorksheet(`批次报告-${batch.batchCode}`);
        sheet.columns = [
            { header: '项目', key: 'item', width: 25 },
            { header: '内容', key: 'value', width: 50 },
        ];
        sheet.addRows([
            { item: '批次编号', value: batch.batchCode },
            { item: '产品名称', value: batch.productName },
            { item: '生产数量', value: `${batch.quantity} ${batch.unit || ''}` },
            { item: '批次状态', value: this.getStatusText(batch.status) },
            { item: '原材料', value: batch.material ? `${batch.material.materialName} (${batch.material.materialCode})` : '-' },
            { item: '供应商', value: batch.material?.supplier || '-' },
            { item: '原材料批次', value: batch.material?.batchNo || '-' },
            { item: '开始时间', value: batch.startTime?.toLocaleString() || '-' },
            { item: '完成时间', value: batch.endTime?.toLocaleString() || '-' },
            { item: '', value: '' },
            { item: '=== 工序流程 ===', value: '' },
        ]);
        batch.processRecords?.forEach((record, index) => {
            sheet.addRows([
                { item: `工序 ${index + 1}`, value: record.processName },
                { item: '  设备', value: `${record.equipmentCode || '-'} ${record.equipmentName || ''}` },
                { item: '  操作人员', value: record.operator },
                { item: '  开始时间', value: record.startTime?.toLocaleString() || '-' },
                { item: '  结束时间', value: record.endTime?.toLocaleString() || '-' },
                { item: '  投入/产出/不良', value: `${record.inputQuantity || 0} / ${record.outputQuantity || 0} / ${record.defectiveQuantity || 0}` },
                { item: '  状态', value: this.getStatusText(record.status) },
                { item: '', value: '' },
            ]);
        });
        sheet.addRow({ item: '=== 质检记录 ===', value: '' });
        batch.qualityInspections?.forEach((inspection, index) => {
            sheet.addRows([
                { item: `质检 ${index + 1}`, value: `${inspection.inspectionType} - ${this.getResultText(inspection.result)}` },
                { item: '  检验员', value: inspection.inspector || '-' },
                { item: '  检验时间', value: inspection.inspectionTime?.toLocaleString() || '-' },
                { item: '  抽检/检验/合格/不良', value: `${inspection.sampleQuantity || 0} / ${inspection.inspectedQuantity || 0} / ${inspection.qualifiedQuantity || 0} / ${inspection.defectiveQuantity || 0}` },
                { item: '', value: '' },
            ]);
        });
        const buffer = await workbook.xlsx.writeBuffer();
        return Buffer.from(buffer);
    }
    getStatusText(status) {
        const statusMap = {
            created: '已创建',
            in_progress: '生产中',
            completed: '已完成',
            quality_check: '质检中',
            shipped: '已出库',
            cancelled: '已取消',
        };
        return statusMap[status] || status;
    }
    getResultText(result) {
        const resultMap = {
            pending: '待检验',
            qualified: '合格',
            unqualified: '不合格',
            rework: '返工',
            scrap: '报废',
        };
        return resultMap[result] || result;
    }
    async getProductionTaktAnalysis(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const processRecords = await this.processRecordRepository.find({
            where: {
                startTime: (0, typeorm_2.Between)(start, end),
                status: 'completed',
            },
            relations: ['process', 'batch'],
            order: { startTime: 'ASC' },
        });
        const processes = await this.processRepository.find({
            where: { status: 'active' },
            order: { sequence: 'ASC' },
        });
        const processAnalysis = {};
        processes.forEach(process => {
            processAnalysis[process.id] = {
                processId: process.id,
                processCode: process.processCode,
                processName: process.processName,
                sequence: process.sequence,
                recordCount: 0,
                durations: [],
                avgDuration: 0,
                minDuration: 0,
                maxDuration: 0,
                totalDuration: 0,
                standardTime: process.standardTime || {},
            };
        });
        processRecords.forEach(record => {
            if (record.endTime && record.startTime && processAnalysis[record.processId]) {
                const duration = record.endTime.getTime() - record.startTime.getTime();
                const durationMinutes = duration / (1000 * 60);
                processAnalysis[record.processId].durations.push(durationMinutes);
            }
        });
        const analysisResult = Object.values(processAnalysis)
            .filter(item => item.durations.length > 0)
            .map(item => {
            const durations = item.durations;
            const total = durations.reduce((a, b) => a + b, 0);
            return {
                ...item,
                recordCount: durations.length,
                totalDuration: Math.round(total * 100) / 100,
                avgDuration: durations.length > 0
                    ? Math.round((total / durations.length) * 100) / 100
                    : 0,
                minDuration: durations.length > 0 ? Math.min(...durations) : 0,
                maxDuration: durations.length > 0 ? Math.max(...durations) : 0,
            };
        });
        const sortedByAvg = [...analysisResult].sort((a, b) => b.avgDuration - a.avgDuration);
        const bottleneckProcess = sortedByAvg[0] || null;
        const totalRecords = processRecords.length;
        const totalDurationAll = analysisResult.reduce((sum, item) => sum + item.totalDuration, 0);
        return {
            period: { startDate, endDate },
            totalProcessRecords: totalRecords,
            totalDurationMinutes: Math.round(totalDurationAll * 100) / 100,
            averageDuration: totalRecords > 0
                ? Math.round((totalDurationAll / totalRecords) * 100) / 100
                : 0,
            processCount: analysisResult.length,
            bottleneckProcess,
            processAnalysis: analysisResult.sort((a, b) => a.sequence - b.sequence),
        };
    }
    async getProcessTrendAnalysis(processId, days = 30) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const records = await this.processRecordRepository.find({
            where: {
                processId,
                startTime: (0, typeorm_2.Between)(startDate, endDate),
                status: 'completed',
            },
            order: { startTime: 'ASC' },
        });
        const dailyData = {};
        records.forEach(record => {
            const dateKey = record.startTime.toISOString().split('T')[0];
            if (!dailyData[dateKey]) {
                dailyData[dateKey] = { date: dateKey, count: 0, totalDuration: 0, avgDuration: 0 };
            }
            if (record.endTime) {
                const duration = (record.endTime.getTime() - record.startTime.getTime()) / (1000 * 60);
                dailyData[dateKey].count++;
                dailyData[dateKey].totalDuration += duration;
            }
        });
        const trendData = Object.values(dailyData).map(item => ({
            ...item,
            avgDuration: item.count > 0 ? Math.round((item.totalDuration / item.count) * 100) / 100 : 0,
            totalDuration: Math.round(item.totalDuration * 100) / 100,
        }));
        return {
            processId,
            days,
            trendData,
            totalRecords: records.length,
        };
    }
};
exports.ReportService = ReportService;
exports.ReportService = ReportService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.BatchEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.ProcessRecordEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.QualityInspectionEntity)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.MaterialEntity)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.ProcessEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ReportService);
//# sourceMappingURL=report.service.js.map