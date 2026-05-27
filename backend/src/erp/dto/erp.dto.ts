import { IsString, IsOptional, IsObject, IsEnum, IsArray } from 'class-validator';

export enum SyncDirection {
  TO_ERP = 'to_erp',
  FROM_ERP = 'from_erp',
}

export enum SyncType {
  FULL = 'full',
  INCREMENTAL = 'incremental',
}

export enum EntityType {
  MATERIAL = 'material',
  BATCH = 'batch',
  PROCESS_RECORD = 'process_record',
  QUALITY_INSPECTION = 'quality_inspection',
}

export enum ErpSystem {
  SAP = 'sap',
  ORACLE = 'oracle',
  UFIDA = 'ufida',
  KINGDEE = 'kingdee',
  CUSTOM = 'custom',
}

export class ErpSyncConfigDto {
  @IsString()
  @IsEnum(ErpSystem)
  erpSystem: string;

  @IsString()
  @IsOptional()
  apiUrl?: string;

  @IsString()
  @IsOptional()
  apiKey?: string;

  @IsString()
  @IsOptional()
  username?: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsObject()
  @IsOptional()
  additionalConfig?: Record<string, any>;
}

export class TriggerSyncDto {
  @IsString()
  @IsEnum(SyncDirection)
  direction: string;

  @IsString()
  @IsEnum(SyncType)
  syncType: string;

  @IsString()
  @IsEnum(EntityType)
  entityType: string;

  @IsOptional()
  @IsArray()
  recordIds?: string[];

  @IsObject()
  @IsOptional()
  filters?: Record<string, any>;
}

export class ErpDataDto {
  @IsString()
  entityType: string;

  @IsArray()
  records: any[];

  @IsString()
  @IsOptional()
  syncToken?: string;
}
