import { AutoMap } from '@automapper/classes';
import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { TrainingRatingAttribute } from './training-rating-attribute.entity';
import { Training } from './training.entity';

@Entity({ name: Tables.TrainingRatingStats })
export class TrainingRatingStats {
  @DeleteDateColumn({
    type: 'timestamptz',
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => Training)
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  trainingId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => TrainingRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: TrainingRatingAttribute;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  ratingAttributeId: string;

  @AutoMap()
  @Column({ type: 'int' })
  sum: number;

  @AutoMap()
  @Column({ type: 'int' })
  count: number;
}
