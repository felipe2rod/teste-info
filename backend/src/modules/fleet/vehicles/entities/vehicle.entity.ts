import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Model } from '../../models/entities/model.entity';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 7 })
  placa: string;

  @Column({ unique: true, length: 17 })
  chassi: string;

  @Column({ unique: true, length: 11 })
  renavam: string;

  @Column({ name: 'model_id' })
  modelId: string;

  @ManyToOne(() => Model, (model) => model.vehicles, { eager: true })
  @JoinColumn({ name: 'model_id' })
  model: Model;

  @Column({ type: 'int' })
  ano: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
