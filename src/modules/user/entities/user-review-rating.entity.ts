import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { UserReview } from './user-review.entity';
import { Tables } from 'src/database/tables.enum';
import { UserRatingAttribute } from './user-rating-attribute.entity';

@Entity({ name: Tables.UserReviewRating })
export class UserReviewRating {
  @Index()
  @AutoMap()
  @ManyToOne(() => UserReview)
  @JoinColumn({ name: 'review_id' })
  review: UserReview;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  reviewId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => UserRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: UserRatingAttribute;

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
