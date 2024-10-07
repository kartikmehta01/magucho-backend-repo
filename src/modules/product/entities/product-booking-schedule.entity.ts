import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { Booking, ProductSchedule } from '../../../modules/entities';
import { AutoMap } from '@automapper/classes';
import { FloatTransformer } from '../../../common/types/float.transformer';

@Entity({ name: Tables.ProductBookingSchedule })
export class ProductBookingSchedule {
  constructor(scheduleId: string, bookingprice: number, quantity: number) {
    this.scheduleId = scheduleId;
    this.bookingPrice = bookingprice;
    this.quantity = quantity;
  }

  @Index()
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @PrimaryColumn({ type: 'uuid' })
  bookingId: string;

  @Index()
  @ManyToOne(() => ProductSchedule)
  @JoinColumn({ name: 'schedule_id' })
  schedule: ProductSchedule;

  @PrimaryColumn({ type: 'uuid' })
  scheduleId: string;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  bookingPrice: number;

  @AutoMap()
  @Column({ type: 'smallint', default: 1 })
  quantity: number;
}
