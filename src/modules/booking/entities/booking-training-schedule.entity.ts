import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import {
  TrainingCustomSlot,
  TrainingSchedule,
} from '../../../modules/entities';
import { AutoMap } from '@automapper/classes';
import { BookingSchedule } from './booking-schedule.entity';

@Entity({ name: Tables.BookingTrainingSchedule })
@Unique(['bookingId', 'scheduleId', 'slotId'])
export class BookingTrainingSchedule extends BookingSchedule {
  @Index()
  @ManyToOne(() => TrainingCustomSlot)
  @JoinColumn({ name: 'slot_id' })
  slot: TrainingCustomSlot;

  @AutoMap()
  @Column({ type: 'uuid' })
  slotId: string;

  @Index()
  @ManyToOne(() => TrainingSchedule)
  @JoinColumn({ name: 'schedule_id' })
  schedule: TrainingSchedule;

  @AutoMap()
  @Column({ type: 'uuid' })
  scheduleId: string;
}
