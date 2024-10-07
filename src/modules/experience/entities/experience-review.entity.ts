import { AutoMap } from '@automapper/classes';
import { Booking, Experience, User } from '../../../modules/entities';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { ExperienceReviewRating } from './experience-review-rating.entity';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReviewType } from '../../../common/types/review.type';

@Entity({ name: Tables.ExperienceReview })
@Index(['userId', 'bookingId', 'reviewType'], {
  unique: true,
  where: `"deleted_at" IS NULL`,
})
export class ExperienceReview extends AbstractAuditableEntity {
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
  @ManyToOne(() => Experience, (exp) => exp.experienceReviews)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;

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
  @ManyToOne(() => ExperienceReview)
  @JoinColumn({ name: 'parent_review_id' })
  parentReview: ExperienceReview;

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
    () => ExperienceReviewRating,
    (experienceRatings) => experienceRatings.review,
    {
      cascade: true,
    },
  )
  experienceRatings: ExperienceReviewRating[];

  @AutoMap()
  @OneToMany(
    () => ExperienceReview,
    (childReview) => childReview.parentReview,
    {
      cascade: true,
    },
  )
  childReviews: ExperienceReview[];
}
