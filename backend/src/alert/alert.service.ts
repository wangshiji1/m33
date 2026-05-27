import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, LessThan, IsNull, Not, Raw } from 'typeorm';
import { AlertEntity, BatchEntity, MaterialEntity, ProcessRecordEntity } from '../entities';
import { CreateAlertDto, UpdateAlertDto, AlertType, AlertSeverity, AlertStatus } from './dto/alert.dto';

@Injectable()
export class AlertService {
  constructor(
    @InjectRepository(AlertEntity)
    private alertRepository: Repository<AlertEntity>,
    @InjectRepository(BatchEntity)
    private batchRepository: Repository<BatchEntity>,
    @InjectRepository(MaterialEntity)
    private materialRepository: Repository<MaterialEntity>,
    @InjectRepository(ProcessRecordEntity)
    private processRecordRepository: Repository<ProcessRecordEntity>,
  ) {}

  async createAlert(dto: CreateAlertDto): Promise<AlertEntity> {
    const alert = this.alertRepository.create({
      ...dto,
      status: AlertStatus.PENDING,
    });
    return this.alertRepository.save(alert);
  }

  async getAlerts(
    page: number = 1,
    pageSize: number = 20,
    status?: string,
    severity?: string,
    alertType?: string,
  ): Promise<{ data: AlertEntity[]; total: number }> {
    const query = this.alertRepository.createQueryBuilder('alert')
      .leftJoinAndSelect('alert.batch', 'batch')
      .leftJoinAndSelect('alert.material', 'material')
      .orderBy('alert.createdAt', 'DESC');

    if (status) {
      query.andWhere('alert.status = :status', { status });
    }
    if (severity) {
      query.andWhere('alert.severity = :severity', { severity });
    }
    if (alertType) {
      query.andWhere('alert.alertType = :alertType', { alertType });
    }

    const [data, total] = await query
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { data, total };
  }

  async getAlertById(id: string): Promise<AlertEntity> {
    const alert = await this.alertRepository.findOne({
      where: { id },
      relations: ['batch', 'material'],
    });
    if (!alert) {
      throw new NotFoundException('预警不存在');
    }
    return alert;
  }

  async updateAlert(id: string, dto: UpdateAlertDto): Promise<AlertEntity> {
    const alert = await this.getAlertById(id);
    
    const updateData: any = { ...dto };
    if (dto.status === AlertStatus.RESOLVED) {
      updateData.resolvedAt = new Date();
    }

    await this.alertRepository.update(id, updateData);
    return this.getAlertById(id);
  }

  async deleteAlert(id: string): Promise<void> {
    const result = await this.alertRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('预警不存在');
    }
  }

  async getAlertStats(): Promise<any> {
    const statusStats = await this.alertRepository
      .createQueryBuilder('alert')
      .select('alert.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('alert.status')
      .getRawMany();

    const severityStats = await this.alertRepository
      .createQueryBuilder('alert')
      .select('alert.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .where('alert.status != :status', { status: AlertStatus.RESOLVED })
      .groupBy('alert.severity')
      .getRawMany();

    const typeStats = await this.alertRepository
      .createQueryBuilder('alert')
      .select('alert.alertType', 'alertType')
      .addSelect('COUNT(*)', 'count')
      .where('alert.status != :status', { status: AlertStatus.RESOLVED })
      .groupBy('alert.alertType')
      .getRawMany();

    return {
      total: await this.alertRepository.count(),
      pending: await this.alertRepository.count({ where: { status: AlertStatus.PENDING } }),
      acknowledged: await this.alertRepository.count({ where: { status: AlertStatus.ACKNOWLEDGED } }),
      resolved: await this.alertRepository.count({ where: { status: AlertStatus.RESOLVED } }),
      statusStats,
      severityStats,
      typeStats,
    };
  }

  async detectBatchTimeouts(): Promise<AlertEntity[]> {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const batches = await this.batchRepository.find({
      where: {
        status: 'in_progress',
        startTime: LessThan(twentyFourHoursAgo),
      },
      relations: ['material'],
    });

    const newAlerts: AlertEntity[] = [];

    for (const batch of batches) {
      const existingAlert = await this.alertRepository.findOne({
        where: {
          batchId: batch.id,
          alertType: AlertType.BATCH_TIMEOUT,
          status: Not(AlertStatus.RESOLVED),
        },
      });

      if (!existingAlert) {
        const durationHours = (now.getTime() - batch.startTime.getTime()) / (1000 * 60 * 60);
        const severity = durationHours > 72 ? AlertSeverity.CRITICAL : 
                        durationHours > 48 ? AlertSeverity.HIGH : 
                        durationHours > 24 ? AlertSeverity.MEDIUM : AlertSeverity.LOW;

        const alert = await this.createAlert({
          alertType: AlertType.BATCH_TIMEOUT,
          severity,
          title: `批次 ${batch.batchCode} 生产超时`,
          description: `批次已生产 ${Math.round(durationHours)} 小时，超过预期生产时间`,
          batchId: batch.id,
          details: {
            batchCode: batch.batchCode,
            productName: batch.productName,
            startTime: batch.startTime,
            durationHours: Math.round(durationHours),
            expectedDurationHours: 24,
          },
        });
        newAlerts.push(alert);
      }
    }

    return newAlerts;
  }

  async detectMaterialShortages(): Promise<AlertEntity[]> {
    const materials = await this.materialRepository.find({
      where: {
        status: 'available',
        quantity: Raw(alias => `${alias} < 10`),
      },
    });

    const newAlerts: AlertEntity[] = [];

    for (const material of materials) {
      const existingAlert = await this.alertRepository.findOne({
        where: {
          materialId: material.id,
          alertType: AlertType.MATERIAL_SHORTAGE,
          status: Not(AlertStatus.RESOLVED),
        },
      });

      if (!existingAlert) {
        const severity = material.quantity < 1 ? AlertSeverity.CRITICAL :
                        material.quantity < 5 ? AlertSeverity.HIGH :
                        AlertSeverity.MEDIUM;

        const alert = await this.createAlert({
          alertType: AlertType.MATERIAL_SHORTAGE,
          severity,
          title: `物料 ${material.materialName} 库存不足`,
          description: `当前库存：${material.quantity} ${material.unit || ''}`,
          materialId: material.id,
          details: {
            materialCode: material.materialCode,
            materialName: material.materialName,
            currentQuantity: material.quantity,
            unit: material.unit,
            threshold: 10,
          },
        });
        newAlerts.push(alert);
      }
    }

    return newAlerts;
  }

  async detectAllAnomalies(): Promise<{ batchTimeouts: AlertEntity[]; materialShortages: AlertEntity[] }> {
    const batchTimeouts = await this.detectBatchTimeouts();
    const materialShortages = await this.detectMaterialShortages();

    return { batchTimeouts, materialShortages };
  }

  async batchAcknowledge(alertIds: string[], userId: string): Promise<void> {
    await this.alertRepository.update(
      { id: In(alertIds) },
      { status: AlertStatus.ACKNOWLEDGED }
    );
  }

  async batchResolve(alertIds: string[], userId: string, note?: string): Promise<void> {
    await this.alertRepository.update(
      { id: In(alertIds) },
      {
        status: AlertStatus.RESOLVED,
        resolvedAt: new Date(),
        resolvedBy: userId,
        resolutionNote: note,
      }
    );
  }
}

function In(ids: string[]) {
  return Raw(alias => `${alias} IN (:...ids)`, { ids });
}
