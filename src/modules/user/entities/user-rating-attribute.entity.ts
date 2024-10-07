import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { UserReviewRating } from './user-review-rating.entity';
import { Tables } from 'src/database/tables.enum';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { UserRatingStats } from './user-rating-stats.entity';

@Entity({ name: Tables.UserRatingAttribute })
export class UserRatingAttribute extends AbstractAuditableEntity {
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
    () => UserReviewRating,
    (attributeRatings) => attributeRatings.ratingAttribute,
    { cascade: true },
  )
  attributeRatings: UserReviewRating[];

  // one to many with user rating stats
  @AutoMap()
  @OneToMany(
    () => UserRatingStats,
    (ratingStats) => ratingStats.ratingAttribute,
    { cascade: true },
  )
  attributeStats: UserRatingStats[];
}
