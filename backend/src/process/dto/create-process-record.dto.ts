import { IsString, IsOptional, IsNumber, IsDateString, IsObject } from 'class-validator';

export class CreateProcessRecordDto {
  @IsString()
  batchId: string;

  @IsString()
  processId: string;

  @IsOptional()
  @IsString()
  processName?: string;

  @IsOptional()
  @IsString()
  equipmentCode?: string;

  @IsOptional()
  @IsString()
  equipmentName?: string;

  @IsString()
  operator: string;

  @IsDateString()
  startTime: string;

  @IsOptional()
  @IsDateString()
  endTime?: string;

  @IsOptional()
  @IsNumber()
  duration?: number;

  @IsOptional()
  @IsNumber()
  inputQuantity?: number;

  @IsOptional()
  @IsNumber()
  outputQuantity?: number;

  @IsOptional()
  @IsNumber()
  defectiveQuantity?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsObject()
  parameters?: Record<string, any>;

  @IsOptional()
  @IsString()
  remarks?: string;
}
