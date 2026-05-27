import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { MaterialService } from './material.service';
import { CreateMaterialDto } from './dto/create-material.dto';

@Controller('materials')
export class MaterialController {
  constructor(private readonly materialService: MaterialService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createMaterial(@Body() dto: CreateMaterialDto) {
    return this.materialService.createMaterial(dto);
  }

  @Get()
  getMaterials(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('materialType') materialType?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.materialService.getMaterials(
      parseInt(page) || 1,
      parseInt(pageSize) || 20,
      materialType,
      status,
      search,
    );
  }

  @Get(':id')
  getMaterialById(@Param('id') id: string) {
    return this.materialService.getMaterialById(id);
  }

  @Get('code/:materialCode')
  getMaterialByCode(@Param('materialCode') materialCode: string) {
    return this.materialService.getMaterialByCode(materialCode);
  }

  @Get(':id/traceability')
  getMaterialTraceability(@Param('id') id: string) {
    return this.materialService.getMaterialTraceability(id);
  }

  @Put(':id')
  updateMaterial(@Param('id') id: string, @Body() dto: Partial<CreateMaterialDto>) {
    return this.materialService.updateMaterial(id, dto);
  }

  @Put(':id/quantity')
  updateMaterialQuantity(
    @Param('id') id: string,
    @Body() body: { quantity: number; operation: 'add' | 'subtract' },
  ) {
    return this.materialService.updateMaterialQuantity(id, body.quantity, body.operation);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteMaterial(@Param('id') id: string) {
    return this.materialService.deleteMaterial(id);
  }
}
