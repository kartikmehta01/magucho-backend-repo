import { Tables } from 'src/database/tables.enum';
import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { ExperienceSlotOption } from './experience-slot-option.entity';
import { ExperienceSchedule } from './experience-schedule.entity';
import { ScheduleStatus } from '../../../common/types/schedule-status';
import { ExperienceCustomPrice } from './experience-custom-price.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { ExperienceWaitlist } from '../../../modules/entities';

@Entity({ name: Tables.ExperienceCustomSlot })
@Unique(['slotOptionId', 'scheduleId'])
@Index(['startTime', 'endTime', 'scheduleId'], {
  unique: true,
  where: `"deleted_at" IS NULL`,
})
@Index(['scheduleId', 'startTime'], {
  unique: true,
  where: `"end_time" IS NULL AND "deleted_at" IS NULL`,
})
@Check(`"booked_quantity"<="quantity"`)
export class ExperienceCustomSlot extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ type: 'timetz' })
  startTime: string;

  @AutoMap()
  @Column({ type: 'timetz', nullable: true })
  endTime: string;

  @AutoMap()
  @Column({ type: 'smallint' })
  quantity: number;

  @AutoMap()
  @Column({ type: 'smallint', default: 0 })
  @Check(`"booked_quantity" >= 0`)
  bookedQuantity: number;

  @AutoMap()
  @Column({
    length: VALIDATIONS.ASSET_SCHEDULE.STATUS.ENTITY.MAX,
    default: ScheduleStatus.AVAILABLE,
  })
  status: ScheduleStatus;

  @Index()
  @AutoMap()
  @ManyToOne(() => ExperienceSlotOption, { nullable: false })
  @JoinColumn({ name: 'slot_option_id' })
  slotOption: ExperienceSlotOption;

  @AutoMap()
  @Column({ type: 'uuid' })
  slotOptionId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => ExperienceSchedule, (schedule) => schedule.slotOptions, {
    nullable: false,
  })
  @JoinColumn({ name: 'schedule_id' })
  schedule: ExperienceSchedule;

  @AutoMap()
  @Column({ type: 'uuid' })
  scheduleId: string;

  @AutoMap()
  @Column({ default: false })
  isAllDay: boolean;

  @AutoMap()
  @OneToMany(() => ExperienceCustomPrice, (option) => option.slot, {
    cascade: true,
  })
  priceOptions?: ExperienceCustomPrice[];

  @AutoMap()
  @OneToMany(() => ExperienceWaitlist, (wl) => wl.experienceSlot, {
    cascade: true,
  })
  waitlist: ExperienceWaitlist[];
}
