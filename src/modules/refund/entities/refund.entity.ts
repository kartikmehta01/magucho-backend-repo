import { AutoMap } from '@automapper/classes';
import { Booking, Payout } from '../../entities';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../constants';
import { RefundStatusType } from '../../../common/types/refund-status.type';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { RefundHistory } from './refund-history.entity';
import { RefundRequest } from './refund-request.entity';
import { getNow } from '../../../common/helpers/date-time.helper';
import { RefundTotal } from './refund-total.entity';

@Entity({ name: Tables.Refund })
export class Refund extends AbstractAuditableEntity {
  constructor(
    bookingId: string,
    pgPaymentId: string,
    refundAmount: number,
    refundPercentage: number,
    status: RefundStatusType,
    isAutoApproved: boolean,
    createdById: string,
    refundRequestId?: string,
  ) {
    super();
    this.bookingId = bookingId;
    this.pgPaymentId = pgPaymentId;
    this.refundAmount = refundAmount;
    this.refundPercentage = refundPercentage;
    this.status = status;
    this.isAutoApproved = isAutoApproved;
    this.createdById = createdById;
    this.refundRequestId = refundRequestId;
    this.refundNumber = `RF-${getNow().valueOf()}`;
  }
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
  @ManyToOne(() => RefundRequest)
  @JoinColumn({ name: 'refund_request_id' })
  refundRequest: RefundRequest;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  refundRequestId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Payout)
  @JoinColumn({ name: 'payout_id' })
  payout: Payout;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  payoutId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REFUND.PG_PAYMENT_ID.ENTITY.MAX })
  pgPaymentId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.REFUND.PG_REFUND_ID.ENTITY.MAX,
    nullable: true,
    unique: true,
  })
  pgRefundId: string;

  @AutoMap()
  @Column({ unique: true, nullable: true })
  refundNumber: string;

  @AutoMap()
  @Column({ type: 'smallint' }) // TODO: Change to decimal
  refundPercentage: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.REFUND.AMOUNT.ENTITY.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.REFUND.AMOUNT.ENTITY.SCALE, // 2
    default: 0.0,
    transformer: FloatTransformer,
  })
  refundAmount: number;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REFUND.STATUS.ENTITY.MAX })
  status: RefundStatusType;

  @AutoMap()
  @Column({ type: 'smallint', default: 0 })
  retryCount: number;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isAutoApproved: boolean;

  @OneToMany(() => RefundHistory, (refundHistory) => refundHistory.refund, {
    cascade: true,
  })
  history: RefundHistory[];

  @OneToMany(() => RefundTotal, (refundTotal) => refundTotal.refund, {
    cascade: true,
  })
  refundTotals: RefundTotal[];
}
