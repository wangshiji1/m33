import { IsString, IsOptional, IsInt, IsArray } from 'class-validator';

export class CreateProcessDto {
  @IsString()
  processCode: string;

  @IsString()
  processName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsInt()
  sequence?: number;

  @IsOptional()
  @IsArray()
  requiredParameters?: string[];

  @IsOptional()
  standardTime?: Record<string, any>;
}
