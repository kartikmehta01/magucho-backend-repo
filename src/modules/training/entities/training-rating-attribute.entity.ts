import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { TrainingReviewRating } from './training-review-rating.entity';
import { Tables } from 'src/database/tables.enum';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { TrainingRatingStats } from './training-rating-stats.entity';

@Entity({ name: Tables.TrainingRatingAttribute })
export class TrainingRatingAttribute extends AbstractAuditableEntity {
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
    () => TrainingReviewRating,
    (attributeRatings) => attributeRatings.ratingAttribute,
    { cascade: true },
  )
  attributeRatings: TrainingReviewRating[];

  @AutoMap()
  @OneToMany(
    () => TrainingRatingStats,
    (attributeStats) => attributeStats.ratingAttribute,
    { cascade: true },
  )
  attributeStats: TrainingRatingStats[];
}
