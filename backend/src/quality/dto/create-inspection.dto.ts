import { IsString, IsOptional, IsNumber, IsDateString, IsArray, IsObject } from 'class-validator';

export class CreateInspectionDto {
  @IsString()
  batchId: string;

  @IsOptional()
  @IsString()
  processId?: string;

  @IsOptional()
  @IsString()
  processName?: string;

  @IsString()
  inspectionType: string;

  @IsOptional()
  @IsString()
  inspector?: string;

  @IsDateString()
  inspectionTime: string;

  @IsOptional()
  @IsNumber()
  sampleQuantity?: number;

  @IsOptional()
  @IsNumber()
  inspectedQuantity?: number;

  @IsOptional()
  @IsNumber()
  qualifiedQuantity?: number;

  @IsOptional()
  @IsNumber()
  defectiveQuantity?: number;

  @IsOptional()
  @IsString()
  result?: string;

  @IsOptional()
  @IsArray()
  inspectionItems?: Array<{
    name: string;
    standard: string;
    actual: string;
    result: string;
  }>;

  @IsOptional()
  @IsArray()
  defects?: Array<{
    type: string;
    description: string;
    quantity: number;
  }>;

  @IsOptional()
  @IsString()
  remarks?: string;

  @IsOptional()
  @IsString()
  attachmentUrl?: string;
}
