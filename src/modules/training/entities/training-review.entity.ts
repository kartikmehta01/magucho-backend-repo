import { AutoMap } from '@automapper/classes';
import { Booking, Training, User } from '../../../modules/entities';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { TrainingReviewRating } from './training-review-rating.entity';
import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReviewType } from '../../../common/types/review.type';

@Entity({ name: Tables.TrainingReview })
@Index(['userId', 'bookingId', 'reviewType'], {
  unique: true,
  where: `"deleted_at" IS NULL`,
})
export class TrainingReview extends AbstractAuditableEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @Column({ type: 'uuid' })
  userId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Training, (trg) => trg.trainingReviews)
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid' })
  bookingId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => TrainingReview)
  @JoinColumn({ name: 'parent_review_id' })
  parentReview: TrainingReview;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  parentReviewId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.ENTITY.MAX,
    nullable: true,
  })
  review: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ASSET_REVIEW.TYPE.ENTITY.MAX,
    default: ReviewType.REVIEW,
  })
  reviewType: ReviewType;

  @AutoMap()
  @OneToMany(
    () => TrainingReviewRating,
    (trainingRatings) => trainingRatings.review,
    {
      cascade: true,
    },
  )
  trainingRatings: TrainingReviewRating[];

  @AutoMap()
  @OneToMany(() => TrainingReview, (childReview) => childReview.parentReview, {
    cascade: true,
  })
  childReviews: TrainingReview[];
}
