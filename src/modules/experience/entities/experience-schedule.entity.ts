import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Experience } from './experience.entity';
import { ScheduleStatus } from '../../../common/types/schedule-status';
import { ExperienceCustomSlot } from './experience-custom-slot.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.ExperienceSchedule })
@Unique(['startDate', 'endDate', 'experienceId'])
export class ExperienceSchedule extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ type: 'date' })
  startDate: Date;

  @AutoMap()
  @Column({ type: 'date' })
  endDate: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => Experience, (experience) => experience.schedule, {
    nullable: false,
  })
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET_SCHEDULE.STATUS.ENTITY.MAX })
  status: ScheduleStatus;

  @AutoMap()
  @OneToMany(() => ExperienceCustomSlot, (option) => option.schedule, {
    cascade: true,
  })
  // TODO: Change name to customSlots
  slotOptions?: ExperienceCustomSlot[];
}
