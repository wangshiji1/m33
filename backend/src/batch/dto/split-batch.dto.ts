import { IsString, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SplitBatchItemDto {
  @IsString()
  batchCode: string;

  @IsNumber()
  quantity: number;
}

export class SplitBatchDto {
  @IsString()
  sourceBatchId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SplitBatchItemDto)
  targetBatches: SplitBatchItemDto[];
}

export class MergeBatchDto {
  @IsArray()
  @IsString({ each: true })
  sourceBatchIds: string[];

  @IsString()
  targetBatchCode: string;

  @IsString()
  productName: string;
}
