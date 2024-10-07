import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Experience } from './experience.entity';
import { AutoMap } from '@automapper/classes';
import { AssetImage } from '../../../common/entities/asset-image.entity';

@Entity({ name: Tables.ExperienceImages })
export class ExperienceImage extends AssetImage {
  @Index()
  @ManyToOne(() => Experience, (experience) => experience.images) //{ nullable: false }??
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;
}
