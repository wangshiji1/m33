import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QualityInspectionEntity } from '../entities';
import { QualityService } from './quality.service';
import { QualityController } from './quality.controller';

@Module({
  imports: [TypeOrmModule.forFeature([QualityInspectionEntity])],
  controllers: [QualityController],
  providers: [QualityService],
  exports: [QualityService],
})
export class QualityModule {}
