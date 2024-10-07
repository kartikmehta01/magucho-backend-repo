import { Entity, ManyToOne, JoinColumn, Column, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Experience } from './experience.entity';
import { DynamicSection } from '../../../common/entities/dynamic-section.entity';
import { AutoMap } from '@automapper/classes';

@Entity({ name: Tables.ExperienceInfoSections })
export class ExperienceInfoSection extends DynamicSection {
  @Index()
  @ManyToOne(() => Experience, (exp) => exp.infoSections)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;
}
