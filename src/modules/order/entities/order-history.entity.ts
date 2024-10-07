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
import { BookingHistory, Order, User } from '../../entities';
import { OrderStatusType } from '../../../common/types/order-status.type';
import { SCHEMA_VALIDATIONS } from '../constants';
import { FloatTransformer } from '../../../common/types/float.transformer';

@Entity({ name: Tables.OrderHistory })
export class OrderHistory {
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
  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @AutoMap()
  @Column({ type: 'uuid' })
  orderId: string;

  // TODO: Unique ??
  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ORDER.PAYMENT_ID.ENTITY.MAX,
    nullable: true,
  })
  pgPaymentId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ORDER.STATUS.ENTITY.MAX })
  status: OrderStatusType;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.ORDER.AMOUNT.ENTITY.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  paymentAmount: number;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  metaData: any;

  @OneToOne(() => BookingHistory, (bh) => bh.orderHistory, {
    cascade: true,
  })
  bookingHistory: BookingHistory;
}
