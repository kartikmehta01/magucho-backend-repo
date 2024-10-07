import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { AutoMap } from '@automapper/classes';
import { Booking } from './booking.entity';

@Entity({ name: Tables.BookingRefundPolicy })
export class BookingRefundPolicy {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @AutoMap()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Index()
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid' })
  bookingId: string;

  // value in percentage
  @AutoMap()
  @Column({ type: 'smallint' })
  value: number;

  @AutoMap()
  @Column({ type: 'smallint' })
  days: number;

  @AutoMap()
  @Column({ type: 'smallint' })
  hours: number;

  @AutoMap()
  @Column({ type: 'smallint' })
  order: number;
}
