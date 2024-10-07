import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { BookingTotalType } from '../../../common/types/booking-total.type';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { Booking } from '../../entities';
import { FloatTransformer } from '../../../common/types/float.transformer';

@Entity({ name: Tables.BookingTotal })
export class BookingTotal extends AbstractEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid' })
  bookingId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.BOOKING_TOTAL.ENTITY.TYPE.MAX })
  type: BookingTotalType;

  @AutoMap()
  @Column({ length: VALIDATIONS.BOOKING_TOTAL.ENTITY.DESCRIPTION.MAX })
  description: string;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 4,
    transformer: FloatTransformer,
    nullable: true,
  })
  rate: number;

  @AutoMap()
  @Column({
    type: 'numeric',
    precision: VALIDATIONS.BOOKING_TOTAL.ENTITY.AMOUNT.PRECISION,
    scale: VALIDATIONS.BOOKING_TOTAL.ENTITY.AMOUNT.SCALE,
    transformer: FloatTransformer,
  })
  amount: number;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  billerId: string;
}
