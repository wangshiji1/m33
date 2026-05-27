import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { MaterialEntity } from './material.entity';
import { ProcessRecordEntity } from './process-record.entity';
import { QualityInspectionEntity } from './quality-inspection.entity';

@Entity('batches')
export class BatchEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  batchCode: string;

  @Column()
  productName: string;

  @Column({ type: 'decimal' })
  quantity: number;

  @Column({ nullable: true })
  unit: string;

  @Column({ nullable: true })
  materialId: string;

  @ManyToOne(() => MaterialEntity, material => material.batches)
  @JoinColumn({ name: 'materialId' })
  material: MaterialEntity;

  @Column({ default: 'created' })
  status: string;

  @Column({ type: 'timestamp', nullable: true })
  startTime: Date;

  @Column({ type: 'timestamp', nullable: true })
  endTime: Date;

  @Column({ nullable: true })
  currentProcess: string;

  @Column({ nullable: true })
  operator: string;

  @Column({ type: 'jsonb', nullable: true })
  customFields: Record<string, any>;

  @OneToMany(() => ProcessRecordEntity, record => record.batch)
  processRecords: ProcessRecordEntity[];

  @OneToMany(() => QualityInspectionEntity, inspection => inspection.batch)
  qualityInspections: QualityInspectionEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
