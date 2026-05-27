import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcessModule } from './process/process.module';
import { BatchModule } from './batch/batch.module';
import { MaterialModule } from './material/material.module';
import { QualityModule } from './quality/quality.module';
import { ReportModule } from './report/report.module';
import { AlertModule } from './alert/alert.module';
import { ErpModule } from './erp/erp.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true,
        logging: false,
      }),
      inject: [ConfigService],
    }),
    ProcessModule,
    BatchModule,
    MaterialModule,
    QualityModule,
    ReportModule,
    AlertModule,
    ErpModule,
  ],
})
export class AppModule {}
