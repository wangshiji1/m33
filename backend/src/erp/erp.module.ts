import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ErpController } from './erp.controller';
import { ErpService } from './erp.service';
import { 
  ErpSyncLogEntity, 
  MaterialEntity, 
  BatchEntity, 
  ProcessRecordEntity, 
  QualityInspectionEntity 
} from '../entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ErpSyncLogEntity,
      MaterialEntity,
      BatchEntity,
      ProcessRecordEntity,
      QualityInspectionEntity,
    ]),
  ],
  controllers: [ErpController],
  providers: [ErpService],
  exports: [ErpService],
})
export class ErpModule {}
