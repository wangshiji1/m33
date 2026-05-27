import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { BatchEntity } from './batch.entity';
import { MaterialEntity } from './material.entity';

@Entity('alerts')
export class AlertEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  alertType: string;

  @Column()
  severity: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  batchId: string;

  @ManyToOne(() => BatchEntity, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'batchId' })
  batch: BatchEntity;

  @Column({ nullable: true })
  materialId: string;

  @ManyToOne(() => MaterialEntity, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'materialId' })
  material: MaterialEntity;

  @Column({ type: 'jsonb', nullable: true })
  details: Record<string, any>;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'timestamp', nullable: true })
  resolvedAt: Date;

  @Column({ nullable: true })
  resolvedBy: string;

  @Column({ type: 'text', nullable: true })
  resolutionNote: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
