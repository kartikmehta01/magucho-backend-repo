import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Training } from './training.entity';
import { AutoMap } from '@automapper/classes';
import { AssetRefundPolicy } from '../../../common/entities/asset-refund-policy.entity';

@Entity({ name: Tables.TrainingRefundPolicy })
export class TrainingRefundPolicy extends AssetRefundPolicy {
  @Index()
  @ManyToOne(() => Training, (training) => training.refundPolicies)
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;
}
