import { AutoMap } from '@automapper/classes';
import { Booking, Product, User } from '../../../modules/entities';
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
import { ProductReviewRating } from './product-review-rating.entity';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReviewType } from '../../../common/types/review.type';

@Entity({ name: Tables.ProductReview })
@Unique(['userId', 'productId', 'bookingId', 'reviewType'])
export class ProductReview extends AbstractAuditableEntity {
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
  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;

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
  @ManyToOne(() => ProductReview)
  @JoinColumn({ name: 'parent_review_id' })
  parentReview: ProductReview;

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
    () => ProductReviewRating,
    (productRatings) => productRatings.review,
    {
      cascade: true,
    },
  )
  productRatings: ProductReviewRating[];

  @AutoMap()
  @OneToMany(() => ProductReview, (childReview) => childReview.parentReview, {
    cascade: true,
  })
  childReviews: ProductReview[];
}
