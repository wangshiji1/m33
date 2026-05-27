import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { BatchService } from './batch.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { SplitBatchDto, MergeBatchDto } from './dto/split-batch.dto';

@Controller('batches')
export class BatchController {
  constructor(private readonly batchService: BatchService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createBatch(@Body() dto: CreateBatchDto) {
    return this.batchService.createBatch(dto);
  }

  @Get()
  getBatches(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.batchService.getBatches(
      parseInt(page) || 1,
      parseInt(pageSize) || 20,
      status,
      search,
    );
  }

  @Get('statistics')
  getBatchStatistics() {
    return this.batchService.getBatchStatistics();
  }

  @Get(':id')
  getBatchById(@Param('id') id: string) {
    return this.batchService.getBatchById(id);
  }

  @Get('code/:batchCode')
  getBatchByCode(@Param('batchCode') batchCode: string) {
    return this.batchService.getBatchByCode(batchCode);
  }

  @Get(':id/traceability')
  getBatchTraceability(@Param('id') id: string) {
    return this.batchService.getBatchTraceability(id);
  }

  @Put(':id')
  updateBatch(@Param('id') id: string, @Body() dto: Partial<CreateBatchDto>) {
    return this.batchService.updateBatch(id, dto);
  }

  @Put(':id/status')
  updateBatchStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.batchService.updateBatchStatus(id, body.status);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteBatch(@Param('id') id: string) {
    return this.batchService.deleteBatch(id);
  }

  @Post('split')
  splitBatch(@Body() dto: SplitBatchDto) {
    return this.batchService.splitBatch(dto);
  }

  @Post('merge')
  mergeBatch(@Body() dto: MergeBatchDto) {
    return this.batchService.mergeBatch(dto);
  }
}
