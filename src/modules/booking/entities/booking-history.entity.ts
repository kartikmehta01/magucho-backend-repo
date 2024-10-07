import { AutoMap } from '@automapper/classes';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { Booking, BookingStatus, OrderHistory, User } from '../../entities';
import { SCHEMA_VALIDATIONS } from '../constants';

@Entity({ name: Tables.BookingHistory })
export class BookingHistory {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @AutoMap()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @AutoMap()
  @Column({ type: 'uuid' })
  createdById: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid' })
  bookingId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => BookingStatus)
  @JoinColumn({ name: 'status_id' })
  status: BookingStatus;

  @AutoMap()
  @Column({ type: 'uuid' })
  statusId: string;

  @AutoMap()
  @OneToOne(() => OrderHistory)
  @JoinColumn({ name: 'order_history_id' })
  orderHistory: OrderHistory;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  orderHistoryId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.BOOKING_HISTORY.ENTITY.REMARKS.MAX,
    nullable: true,
  })
  remarks: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  notify: boolean;
}
