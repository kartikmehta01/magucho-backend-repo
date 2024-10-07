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
import { ProductReview } from './product-review.entity';
import { ProductRatingAttribute } from './product-rating-attribute.entity';

@Entity({ name: Tables.ProductReviewRating })
export class ProductReviewRating {
  @AutoMap()
  @ManyToOne(() => ProductReview)
  @JoinColumn({ name: 'review_id' })
  review: ProductReview;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  reviewId: string;

  @AutoMap()
  @ManyToOne(() => ProductRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: ProductRatingAttribute;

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
