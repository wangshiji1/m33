import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ProcessService } from './process.service';
import { CreateProcessDto } from './dto/create-process.dto';
import { CreateProcessRecordDto } from './dto/create-process-record.dto';
import { OfflineSyncDto } from './dto/offline-sync.dto';

@Controller('processes')
export class ProcessController {
  constructor(private readonly processService: ProcessService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createProcess(@Body() dto: CreateProcessDto) {
    return this.processService.createProcess(dto);
  }

  @Get()
  getAllProcesses() {
    return this.processService.getAllProcesses();
  }

  @Get(':id')
  getProcessById(@Param('id') id: string) {
    return this.processService.getProcessById(id);
  }

  @Put(':id')
  updateProcess(@Param('id') id: string, @Body() dto: Partial<CreateProcessDto>) {
    return this.processService.updateProcess(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteProcess(@Param('id') id: string) {
    return this.processService.deleteProcess(id);
  }

  @Post('records')
  @HttpCode(HttpStatus.CREATED)
  createProcessRecord(@Body() dto: CreateProcessRecordDto) {
    return this.processService.createProcessRecord(dto);
  }

  @Get('records/list')
  getProcessRecords(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('batchId') batchId?: string,
    @Query('processId') processId?: string,
  ) {
    return this.processService.getProcessRecords(
      parseInt(page) || 1,
      parseInt(pageSize) || 20,
      batchId,
      processId,
    );
  }

  @Get('records/:id')
  getProcessRecordById(@Param('id') id: string) {
    return this.processService.getProcessRecordById(id);
  }

  @Put('records/:id')
  updateProcessRecord(@Param('id') id: string, @Body() dto: Partial<CreateProcessRecordDto>) {
    return this.processService.updateProcessRecord(id, dto);
  }

  @Post('sync/offline')
  syncOfflineRecords(@Body() dto: OfflineSyncDto) {
    return this.processService.syncOfflineRecords(dto);
  }

  @Get('records/batch/:batchId')
  getProcessRecordsByBatchId(@Param('batchId') batchId: string) {
    return this.processService.getProcessRecordsByBatchId(batchId);
  }
}
