import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcessEntity, ProcessRecordEntity } from '../entities';
import { ProcessService } from './process.service';
import { ProcessController } from './process.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProcessEntity, ProcessRecordEntity])],
  controllers: [ProcessController],
  providers: [ProcessService],
  exports: [ProcessService],
})
export class ProcessModule {}
