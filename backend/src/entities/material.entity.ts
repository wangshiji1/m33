import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { BatchEntity } from './batch.entity';

@Entity('materials')
export class MaterialEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  materialCode: string;

  @Column()
  materialName: string;

  @Column()
  materialType: string;

  @Column({ nullable: true })
  specification: string;

  @Column({ nullable: true })
  unit: string;

  @Column({ type: 'decimal', default: 0 })
  quantity: number;

  @Column({ nullable: true })
  supplier: string;

  @Column({ nullable: true })
  batchNo: string;

  @Column({ type: 'timestamp', nullable: true })
  productionDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  expiryDate: Date;

  @Column({ default: 'available' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  properties: Record<string, any>;

  @OneToMany(() => BatchEntity, batch => batch.material)
  batches: BatchEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
