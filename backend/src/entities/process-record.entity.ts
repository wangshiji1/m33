import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { BatchEntity } from './batch.entity';
import { ProcessEntity } from './process.entity';

@Entity('process_records')
export class ProcessRecordEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  batchId: string;

  @ManyToOne(() => BatchEntity, batch => batch.processRecords)
  @JoinColumn({ name: 'batchId' })
  batch: BatchEntity;

  @Column()
  processId: string;

  @ManyToOne(() => ProcessEntity, process => process.processRecords)
  @JoinColumn({ name: 'processId' })
  process: ProcessEntity;

  @Column({ nullable: true })
  processName: string;

  @Column({ nullable: true })
  equipmentCode: string;

  @Column({ nullable: true })
  equipmentName: string;

  @Column()
  operator: string;

  @Column({ type: 'timestamp' })
  startTime: Date;

  @Column({ type: 'timestamp', nullable: true })
  endTime: Date;

  @Column({ type: 'decimal', nullable: true })
  duration: number;

  @Column({ type: 'decimal', nullable: true })
  inputQuantity: number;

  @Column({ type: 'decimal', nullable: true })
  outputQuantity: number;

  @Column({ type: 'decimal', nullable: true })
  defectiveQuantity: number;

  @Column({ default: 'completed' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  parameters: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  remarks: string;

  @Column({ type: 'bigint', default: 0 })
  version: number;

  @Column({ type: 'timestamp', nullable: true })
  clientTimestamp: Date;

  @Column({ type: 'boolean', default: false })
  isFromOffline: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
