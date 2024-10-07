import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { ExperienceReviewRating } from './experience-review-rating.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ExperienceRatingStats } from './experience-rating-stats.entity';

@Entity({ name: Tables.ExperienceRatingAttribute })
export class ExperienceRatingAttribute extends AbstractAuditableEntity {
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
    () => ExperienceReviewRating,
    (attributeRatings) => attributeRatings.ratingAttribute,
    { cascade: true },
  )
  attributeRatings: ExperienceReviewRating[];

  @AutoMap()
  @OneToMany(
    () => ExperienceRatingStats,
    (attributeStats) => attributeStats.ratingAttribute,
    { cascade: true },
  )
  attributeStats: ExperienceRatingStats[];
}
