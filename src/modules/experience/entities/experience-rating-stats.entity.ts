import { AutoMap } from '@automapper/classes';
import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { Experience } from './experience.entity';
import { ExperienceRatingAttribute } from './experience-rating-attribute.entity';

@Entity({ name: Tables.ExperienceRatingStats })
export class ExperienceRatingStats {
  @DeleteDateColumn({
    type: 'timestamptz',
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => Experience)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  experienceId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => ExperienceRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: ExperienceRatingAttribute;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  ratingAttributeId: string;

  @AutoMap()
  @Column({ type: 'int' })
  sum: number;

  @AutoMap()
  @Column({ type: 'int' })
  count: number;
}
