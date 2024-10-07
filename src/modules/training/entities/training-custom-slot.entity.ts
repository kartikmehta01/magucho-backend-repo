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
import { TrainingSlotOption } from './training-slot-option.entity';
import { TrainingSchedule } from './training-schedule.entity';
import { ScheduleStatus } from '../../../common/types/schedule-status';
import { TrainingCustomPrice } from './training-custom-price.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { TrainingWaitlist } from '../../../modules/entities';

@Entity({ name: Tables.TrainingCustomSlot })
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
export class TrainingCustomSlot extends AbstractAuditableEntity {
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
  @ManyToOne(() => TrainingSlotOption, { nullable: false })
  @JoinColumn({ name: 'slot_option_id' })
  slotOption: TrainingSlotOption;

  @AutoMap()
  @Column({ type: 'uuid' })
  slotOptionId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => TrainingSchedule, (schedule) => schedule.slotOptions, {
    nullable: false,
  })
  @JoinColumn({ name: 'schedule_id' })
  schedule: TrainingSchedule;

  @AutoMap()
  @Column({ type: 'uuid' })
  scheduleId: string;

  @AutoMap()
  @Column({ default: false })
  isAllDay: boolean;

  @AutoMap()
  @OneToMany(() => TrainingCustomPrice, (option) => option.slot, {
    cascade: true,
  })
  priceOptions?: TrainingCustomPrice[];

  @AutoMap()
  @OneToMany(() => TrainingWaitlist, (wl) => wl.trainingSlot, {
    cascade: true,
  })
  waitlist: TrainingWaitlist[];
}
