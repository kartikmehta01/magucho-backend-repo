import { AutoMap } from '@automapper/classes';
import { Booking } from '../../entities';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../constants';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { RefundRequestStatus } from '../../../common/types/refund-request-status';
import { Refund } from './refund.entity';
import { RefundRequestHistory } from './refund-request-history.entity';

@Entity({ name: Tables.RefundRequest })
export class RefundRequest extends AbstractAuditableEntity {
  @Index()
  @AutoMap()
  @OneToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid', unique: true })
  bookingId: string;

  @AutoMap()
  @Column({ unique: true })
  requestNumber: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.REFUND_REQUEST.MESSAGE.ENTITY.MAX,
    nullable: true,
  })
  message: string;

  @AutoMap()
  @Column({ type: 'smallint' })
  daysAfter: number;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.REFUND_REQUEST.STATUS.ENTITY.MAX,
    default: RefundRequestStatus.ISSUE_RAISED,
  })
  status: RefundRequestStatus;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isAdminApproved: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isVendorApproved: boolean;

  @AutoMap()
  @Column({ type: 'smallint', nullable: true }) // TODO: Change to decimal
  percentageApproved: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.REFUND.AMOUNT.ENTITY.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.REFUND.AMOUNT.ENTITY.SCALE, // 2
    // default: 0.0,
    nullable: true,
    transformer: FloatTransformer,
  })
  amountRefunded: number;

  @AutoMap()
  @Column({ type: 'timestamptz', nullable: true })
  closureDate: Date;

  @OneToMany(() => Refund, (refund) => refund.refundRequest, {
    cascade: true,
  })
  refunds: Refund[];

  @OneToMany(
    () => RefundRequestHistory,
    (requestHistory) => requestHistory.refundRequest,
    { cascade: true },
  )
  history: RefundRequestHistory[];
}
