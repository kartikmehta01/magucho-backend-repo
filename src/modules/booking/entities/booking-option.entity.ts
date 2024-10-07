import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { Booking } from '../../../modules/entities';
import { Column, Index, JoinColumn, ManyToOne } from 'typeorm';
import { AutoMap } from '@automapper/classes';

export class BookingOption extends AbstractEntity {
  @AutoMap()
  @Column({ length: 50 })
  name: string;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  price: number;

  @AutoMap()
  @Column({ type: 'smallint', default: 1 })
  quantity: number;

  @Index()
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid' })
  bookingId: string;
}
