import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { AlertService } from './alert.service';
import { CreateAlertDto, UpdateAlertDto } from './dto/alert.dto';

@Controller('alerts')
export class AlertController {
  constructor(private readonly alertService: AlertService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createAlert(@Body() dto: CreateAlertDto) {
    return this.alertService.createAlert(dto);
  }

  @Get()
  getAlerts(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('severity') severity?: string,
    @Query('alertType') alertType?: string,
  ) {
    return this.alertService.getAlerts(
      parseInt(page) || 1,
      parseInt(pageSize) || 20,
      status,
      severity,
      alertType,
    );
  }

  @Get('stats')
  getAlertStats() {
    return this.alertService.getAlertStats();
  }

  @Get(':id')
  getAlertById(@Param('id') id: string) {
    return this.alertService.getAlertById(id);
  }

  @Put(':id')
  updateAlert(@Param('id') id: string, @Body() dto: UpdateAlertDto) {
    return this.alertService.updateAlert(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteAlert(@Param('id') id: string) {
    return this.alertService.deleteAlert(id);
  }

  @Post('detect/batch-timeouts')
  detectBatchTimeouts() {
    return this.alertService.detectBatchTimeouts();
  }

  @Post('detect/material-shortages')
  detectMaterialShortages() {
    return this.alertService.detectMaterialShortages();
  }

  @Post('detect/all')
  detectAllAnomalies() {
    return this.alertService.detectAllAnomalies();
  }

  @Post('batch/acknowledge')
  batchAcknowledge(
    @Body() body: { alertIds: string[]; userId: string },
  ) {
    return this.alertService.batchAcknowledge(body.alertIds, body.userId);
  }

  @Post('batch/resolve')
  batchResolve(
    @Body() body: { alertIds: string[]; userId: string; note?: string },
  ) {
    return this.alertService.batchResolve(body.alertIds, body.userId, body.note);
  }
}
