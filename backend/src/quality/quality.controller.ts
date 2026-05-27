import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { QualityService } from './quality.service';
import { CreateInspectionDto } from './dto/create-inspection.dto';

@Controller('quality')
export class QualityController {
  constructor(private readonly qualityService: QualityService) {}

  @Post('inspections')
  @HttpCode(HttpStatus.CREATED)
  createInspection(@Body() dto: CreateInspectionDto) {
    return this.qualityService.createInspection(dto);
  }

  @Get('inspections')
  getInspections(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('batchId') batchId?: string,
    @Query('result') result?: string,
    @Query('inspectionType') inspectionType?: string,
  ) {
    return this.qualityService.getInspections(
      parseInt(page) || 1,
      parseInt(pageSize) || 20,
      batchId,
      result,
      inspectionType,
    );
  }

  @Get('inspections/statistics')
  getQualityStatistics() {
    return this.qualityService.getQualityStatistics();
  }

  @Get('inspections/fpy')
  getFirstPassYield(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.qualityService.getFirstPassYield(startDate, endDate);
  }

  @Get('inspections/batch/:batchId')
  getBatchInspections(@Param('batchId') batchId: string) {
    return this.qualityService.getBatchInspections(batchId);
  }

  @Get('inspections/:id')
  getInspectionById(@Param('id') id: string) {
    return this.qualityService.getInspectionById(id);
  }

  @Put('inspections/:id')
  updateInspection(@Param('id') id: string, @Body() dto: Partial<CreateInspectionDto>) {
    return this.qualityService.updateInspection(id, dto);
  }

  @Delete('inspections/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteInspection(@Param('id') id: string) {
    return this.qualityService.deleteInspection(id);
  }
}
