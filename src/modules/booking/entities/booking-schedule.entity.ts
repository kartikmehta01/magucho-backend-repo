import { AutoMap } from '@automapper/classes';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Column, Index, JoinColumn, OneToOne } from 'typeorm';
import { Booking } from './booking.entity';

export class BookingSchedule extends AbstractEntity {
  @AutoMap()
  @Column({ type: 'date' })
  startDate: Date;

  @AutoMap()
  @Column({ type: 'date' })
  endDate: Date;

  @AutoMap()
  @Column({ type: 'timetz', nullable: true })
  startTime: string;

  @AutoMap()
  @Column({ type: 'timetz', nullable: true })
  endTime: string;

  @AutoMap()
  @Column({ type: 'smallint', default: 1 })
  quantity: number;

  @Index()
  @OneToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @Column({ type: 'uuid' })
  bookingId: string;
}
