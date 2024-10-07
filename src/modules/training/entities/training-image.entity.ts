import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Training } from './training.entity';
import { AutoMap } from '@automapper/classes';
import { AssetImage } from '../../../common/entities/asset-image.entity';

@Entity({ name: Tables.TrainingImages })
export class TrainingImage extends AssetImage {
  @Index()
  @ManyToOne(() => Training, (training) => training.images) //{ nullable: false }??
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;
}
