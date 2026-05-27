import { IsString, IsOptional, IsNumber, IsDateString, IsObject } from 'class-validator';

export class CreateMaterialDto {
  @IsString()
  materialCode: string;

  @IsString()
  materialName: string;

  @IsString()
  materialType: string;

  @IsOptional()
  @IsString()
  specification?: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsNumber()
  quantity?: number;

  @IsOptional()
  @IsString()
  supplier?: string;

  @IsOptional()
  @IsString()
  batchNo?: string;

  @IsOptional()
  @IsDateString()
  productionDate?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsObject()
  properties?: Record<string, any>;
}
