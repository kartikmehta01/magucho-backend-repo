import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { TrainingReview } from './training-review.entity';
import { TrainingRatingAttribute } from './training-rating-attribute.entity';
import { Tables } from 'src/database/tables.enum';

@Entity({ name: Tables.TrainingReviewRating })
export class TrainingReviewRating {
  @AutoMap()
  @ManyToOne(() => TrainingReview)
  @JoinColumn({ name: 'review_id' })
  review: TrainingReview;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  reviewId: string;

  @AutoMap()
  @ManyToOne(() => TrainingRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: TrainingRatingAttribute;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  ratingAttributeId: string;

  @AutoMap()
  @Column({ type: 'smallint' })
  value: number;

  // TODO : might need deleted by
  @DeleteDateColumn({
    type: 'timestamptz',
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt: Date;
}
