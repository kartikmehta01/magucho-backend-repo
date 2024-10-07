import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { ProductReviewRating } from './product-review-rating.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ProductRatingStats } from './product-rating-stats.entity';

@Entity({ name: Tables.ProductRatingAttribute })
export class ProductRatingAttribute extends AbstractAuditableEntity {
  @AutoMap()
  @Column({
    unique: true,
    length: SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NAME.ENTITY.MAX,
  })
  name: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.LABEL.ENTITY.MAX })
  label: string;

  @AutoMap()
  @OneToMany(
    () => ProductReviewRating,
    (attributeRatings) => attributeRatings.ratingAttribute,
    { cascade: true },
  )
  attributeRatings: ProductReviewRating[];

  @AutoMap()
  @OneToMany(
    () => ProductRatingStats,
    (attributeStats) => attributeStats.ratingAttribute,
    { cascade: true },
  )
  attributeStats: ProductRatingStats[];
}
