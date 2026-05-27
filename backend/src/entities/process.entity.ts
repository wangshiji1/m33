import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ProcessRecordEntity } from './process-record.entity';

@Entity('processes')
export class ProcessEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  processCode: string;

  @Column()
  processName: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  department: string;

  @Column({ type: 'int', default: 0 })
  sequence: number;

  @Column({ default: 'active' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  requiredParameters: string[];

  @Column({ type: 'jsonb', nullable: true })
  standardTime: Record<string, any>;

  @OneToMany(() => ProcessRecordEntity, record => record.process)
  processRecords: ProcessRecordEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
