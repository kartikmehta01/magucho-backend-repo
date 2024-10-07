import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import {
  ExperienceCustomSlot,
  ExperienceSchedule,
} from '../../../modules/entities';
import { AutoMap } from '@automapper/classes';
import { BookingSchedule } from './booking-schedule.entity';

@Entity({ name: Tables.BookingExperienceSchedule })
@Unique(['bookingId', 'scheduleId', 'slotId'])
export class BookingExperienceSchedule extends BookingSchedule {
  @Index()
  @ManyToOne(() => ExperienceCustomSlot)
  @JoinColumn({ name: 'slot_id' })
  slot: ExperienceCustomSlot;

  @AutoMap()
  @Column({ type: 'uuid' })
  slotId: string;

  @Index()
  @ManyToOne(() => ExperienceSchedule)
  @JoinColumn({ name: 'schedule_id' })
  schedule: ExperienceSchedule;

  @AutoMap()
  @Column({ type: 'uuid' })
  scheduleId: string;
}
