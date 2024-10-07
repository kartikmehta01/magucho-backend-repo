import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Tables } from 'src/database/tables.enum';
import { ExperienceReview } from './experience-review.entity';
import { ExperienceRatingAttribute } from './experience-rating-attribute.entity';

@Entity({ name: Tables.ExperienceReviewRating })
export class ExperienceReviewRating {
  @AutoMap()
  @ManyToOne(() => ExperienceReview)
  @JoinColumn({ name: 'review_id' })
  review: ExperienceReview;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  reviewId: string;

  @AutoMap()
  @ManyToOne(() => ExperienceRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: ExperienceRatingAttribute;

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
