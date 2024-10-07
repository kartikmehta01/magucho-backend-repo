import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { Experience } from './experience.entity';
import { AutoMap } from '@automapper/classes';
import { Location } from '../../../common/entities/location.entity';

@Entity({ name: Tables.ExperienceLocation })
export class ExperienceLocation extends Location {
  @Index()
  @OneToOne(() => Experience, (experience) => experience.primaryLocation)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;
}
