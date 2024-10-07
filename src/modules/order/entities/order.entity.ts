import { AutoMap } from '@automapper/classes';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Booking } from '../../booking/entities/booking.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { SCHEMA_VALIDATIONS } from '../constants';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { OrderStatusType } from '../../../common/types/order-status.type';
import { OrderHistory } from '../../../modules/entities';

@Entity({ name: Tables.Order })
export class Order extends AbstractEntity {
  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ORDER.ORDER_ID.ENTITY.MAX,
    unique: true,
  })
  pgOrderId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ORDER.STATUS.ENTITY.MAX,
    default: OrderStatusType.CREATED,
  })
  status: OrderStatusType;

  @AutoMap()
  @Column({ type: 'timestamptz', nullable: true })
  expireAt: Date;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION, // 15
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE, // 2
    default: 0.0,
    transformer: FloatTransformer,
  })
  subTotal: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  taxAmount: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  commissionAmount: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  netPgFee: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  total: number;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ORDER.PAYMENT_METHOD.ENTITY.MAX,
    nullable: true,
  })
  paymentMethod: string;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  metaData: any;

  @OneToMany(() => OrderHistory, (orderHistory) => orderHistory.order, {
    cascade: true,
  })
  history: OrderHistory[];

  @OneToMany(() => Booking, (booking) => booking.order, {
    cascade: true,
  })
  bookings: Booking[];
}
