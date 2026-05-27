import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';

export enum AlertType {
  BATCH_TIMEOUT = 'batch_timeout',
  MATERIAL_SHORTAGE = 'material_shortage',
  QUALITY_ISSUE = 'quality_issue',
  EQUIPMENT_ALERT = 'equipment_alert',
  PROCESS_DELAY = 'process_delay',
}

export enum AlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum AlertStatus {
  PENDING = 'pending',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

export class CreateAlertDto {
  @IsString()
  @IsEnum(AlertType)
  alertType: string;

  @IsString()
  @IsEnum(AlertSeverity)
  severity: string;

  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  batchId?: string;

  @IsString()
  @IsOptional()
  materialId?: string;

  @IsObject()
  @IsOptional()
  details?: Record<string, any>;
}

export class UpdateAlertDto {
  @IsString()
  @IsEnum(AlertStatus)
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  resolvedBy?: string;

  @IsString()
  @IsOptional()
  resolutionNote?: string;
}
