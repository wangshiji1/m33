import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertController } from './alert.controller';
import { AlertService } from './alert.service';
import { AlertEntity, BatchEntity, MaterialEntity, ProcessRecordEntity } from '../entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([AlertEntity, BatchEntity, MaterialEntity, ProcessRecordEntity]),
  ],
  controllers: [AlertController],
  providers: [AlertService],
  exports: [AlertService],
})
export class AlertModule {}
