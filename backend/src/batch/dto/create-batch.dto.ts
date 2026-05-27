import { IsString, IsOptional, IsNumber, IsDateString, IsObject } from 'class-validator';

export class CreateBatchDto {
  @IsString()
  batchCode: string;

  @IsString()
  productName: string;

  @IsNumber()
  quantity: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsString()
  materialId?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsDateString()
  startTime?: string;

  @IsOptional()
  @IsString()
  operator?: string;

  @IsOptional()
  @IsObject()
  customFields?: Record<string, any>;
}
