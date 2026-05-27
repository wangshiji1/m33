import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { BatchEntity } from './batch.entity';

@Entity('quality_inspections')
export class QualityInspectionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  batchId: string;

  @ManyToOne(() => BatchEntity, batch => batch.qualityInspections)
  @JoinColumn({ name: 'batchId' })
  batch: BatchEntity;

  @Column({ nullable: true })
  processId: string;

  @Column({ nullable: true })
  processName: string;

  @Column()
  inspectionType: string;

  @Column({ nullable: true })
  inspector: string;

  @Column({ type: 'timestamp' })
  inspectionTime: Date;

  @Column({ type: 'decimal', nullable: true })
  sampleQuantity: number;

  @Column({ type: 'decimal', nullable: true })
  inspectedQuantity: number;

  @Column({ type: 'decimal', nullable: true })
  qualifiedQuantity: number;

  @Column({ type: 'decimal', nullable: true })
  defectiveQuantity: number;

  @Column({ default: 'pending' })
  result: string;

  @Column({ type: 'jsonb', nullable: true })
  inspectionItems: Array<{
    name: string;
    standard: string;
    actual: string;
    result: string;
  }>;

  @Column({ type: 'jsonb', nullable: true })
  defects: Array<{
    type: string;
    description: string;
    quantity: number;
  }>;

  @Column({ type: 'text', nullable: true })
  remarks: string;

  @Column({ nullable: true })
  attachmentUrl: string;

  @CreateDateColumn()
  createdAt: Date;
}
