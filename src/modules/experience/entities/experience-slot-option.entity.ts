import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Experience } from './experience.entity';
import { SlotOption } from '../../../common/entities/slot-option.entity';

@Entity({ name: Tables.ExperienceSlotOption })
@Unique(['name', 'experienceId'])
@Index(['startTime', 'endTime', 'experienceId'], {
  unique: true,
  where: `"deleted_at" IS NULL`,
})
@Index(['experienceId', 'startTime'], {
  unique: true,
  where: `"end_time" IS NULL AND "deleted_at" IS NULL`,
})
export class ExperienceSlotOption extends SlotOption {
  @Index()
  @AutoMap()
  @ManyToOne(() => Experience, (exp) => exp.slotOptions, { nullable: false })
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;
}
