import { IsString, IsNumber, IsArray, IsDate, IsOptional, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class OfflineProcessRecordDto {
  @IsString()
  id: string;

  @IsString()
  batchId: string;

  @IsString()
  processId: string;

  @IsString()
  @IsOptional()
  processName?: string;

  @IsString()
  @IsOptional()
  equipmentCode?: string;

  @IsString()
  @IsOptional()
  equipmentName?: string;

  @IsString()
  operator: string;

  @IsDate()
  @Type(() => Date)
  startTime: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  endTime?: Date;

  @IsNumber()
  @IsOptional()
  duration?: number;

  @IsNumber()
  @IsOptional()
  inputQuantity?: number;

  @IsNumber()
  @IsOptional()
  outputQuantity?: number;

  @IsNumber()
  @IsOptional()
  defectiveQuantity?: number;

  @IsString()
  @IsOptional()
  status?: string;

  @IsOptional()
  parameters?: Record<string, any>;

  @IsString()
  @IsOptional()
  remarks?: string;

  @IsNumber()
  version: number;

  @IsDate()
  @Type(() => Date)
  clientTimestamp: Date;
}

export class OfflineSyncDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfflineProcessRecordDto)
  records: OfflineProcessRecordDto[];

  @IsString()
  deviceId: string;
}

export class SyncResultDto {
  successCount: number;
  conflictCount: number;
  errorCount: number;
  conflicts: Array<{
    recordId: string;
    reason: string;
    serverVersion?: number;
    clientVersion?: number;
  }>;
  errors: Array<{
    recordId: string;
    message: string;
  }>;
}
