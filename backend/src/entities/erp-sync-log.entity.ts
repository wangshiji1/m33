import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('erp_sync_logs')
export class ErpSyncLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  syncType: string;

  @Column()
  direction: string;

  @Column()
  entityType: string;

  @Column({ type: 'text', nullable: true })
  erpSystem: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'int', default: 0 })
  totalRecords: number;

  @Column({ type: 'int', default: 0 })
  successCount: number;

  @Column({ type: 'int', default: 0 })
  errorCount: number;

  @Column({ type: 'jsonb', nullable: true })
  errorDetails: Array<{ recordId?: string; message: string }>;

  @Column({ type: 'text', nullable: true })
  syncToken: string;

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
