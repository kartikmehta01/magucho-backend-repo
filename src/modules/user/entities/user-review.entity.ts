import { AutoMap } from '@automapper/classes';
import { Booking, User } from '../../entities';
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
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { UserReviewRating } from './user-review-rating.entity';

@Entity({ name: Tables.UserReview })
@Unique(['userId', 'vendorId', 'bookingId'])
export class UserReview extends AbstractAuditableEntity {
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
  @ManyToOne(() => User)
  @JoinColumn({ name: 'vendor_id' })
  vendor: User;

  @AutoMap()
  @Column({ type: 'uuid' })
  vendorId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid' })
  bookingId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.ENTITY.MAX,
    nullable: true,
  })
  review: string;

  @AutoMap()
  @OneToMany(() => UserReviewRating, (userRatings) => userRatings.review, {
    cascade: true,
  })
  userRatings: UserReviewRating[];
}
