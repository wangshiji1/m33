import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BatchEntity, ProcessRecordEntity, QualityInspectionEntity, MaterialEntity } from '../entities';
import { ReportService } from './report.service';
import { ReportController } from './report.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BatchEntity, ProcessRecordEntity, QualityInspectionEntity, MaterialEntity])],
  controllers: [ReportController],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {}
