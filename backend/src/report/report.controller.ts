import { Controller, Get, Query, Param, Res, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ReportService } from './report.service';
import { HttpCode, HttpException } from '@nestjs/common';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('production')
  async generateProductionReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('format') format: 'excel' | 'pdf' = 'excel',
    @Res() res: Response,
  ) {
    try {
      const buffer = await this.reportService.generateProductionReport(startDate, endDate, format);
      
      const fileName = `生产报表_${startDate}_${endDate}.xlsx`;
      
      res.set({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(fileName)}"`,
      });
      
      res.send(buffer);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: '生成报表失败', error: error.message });
    }
  }

  @Get('batch/:batchId')
  async generateBatchReport(
    @Param('batchId') batchId: string,
    @Res() res: Response,
  ) {
    try {
      const buffer = await this.reportService.generateBatchReport(batchId);
      
      const fileName = `批次追溯报告_${batchId}.xlsx`;
      
      res.set({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(fileName)}"`,
      });
      
      res.send(buffer);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: '生成报表失败', error: error.message });
    }
  }

  @Get('takt-analysis')
  async getProductionTaktAnalysis(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    try {
      return await this.reportService.getProductionTaktAnalysis(startDate, endDate);
    } catch (error) {
      throw new HttpException('获取生产节拍分析失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('process-trend')
  async getProcessTrendAnalysis(
    @Query('processId') processId: string,
    @Query('days') days?: string,
  ) {
    try {
      const daysNum = days ? parseInt(days) : 30;
      return await this.reportService.getProcessTrendAnalysis(processId, daysNum);
    } catch (error) {
      throw new HttpException('获取工序趋势分析失败', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
