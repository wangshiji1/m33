import { Controller, Get, Post, Put, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ErpService } from './erp.service';
import { ErpSyncConfigDto, TriggerSyncDto, ErpDataDto } from './dto/erp.dto';

@Controller('erp')
export class ErpController {
  constructor(private readonly erpService: ErpService) {}

  @Post('configure')
  configureErp(@Body() config: ErpSyncConfigDto) {
    return this.erpService.configureErp(config);
  }

  @Get('logs')
  getSyncLogs(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('direction') direction?: string,
    @Query('entityType') entityType?: string,
  ) {
    return this.erpService.getSyncLogs(
      parseInt(page) || 1,
      parseInt(pageSize) || 20,
      status,
      direction,
      entityType,
    );
  }

  @Get('stats')
  getSyncStats() {
    return this.erpService.getSyncStats();
  }

  @Post('sync')
  triggerSync(@Body() dto: TriggerSyncDto) {
    return this.erpService.triggerSync(dto);
  }

  @Post('receive')
  receiveErpData(@Body() dto: ErpDataDto) {
    return this.erpService.receiveErpData(dto);
  }

  @Get('test-connection')
  testConnection(@Query('erpSystem') erpSystem: string) {
    return this.erpService.testConnection(erpSystem);
  }
}
