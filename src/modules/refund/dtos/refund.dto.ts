import { AutoMap } from '@automapper/classes';
import { RefundStatusType } from 'src/common/types/refund-status.type';
import { RefundType } from 'src/common/types/refund.type';

export class RefundDto {
  @AutoMap()
  id: string;

  @AutoMap()
  bookingNumber: string;

  @AutoMap()
  assetId: string;

  @AutoMap()
  assetName: string;

  @AutoMap()
  bookingTotal: number;

  @AutoMap()
  refundRequestId: string;

  @AutoMap()
  payoutId: string;

  @AutoMap()
  pgPaymentId: string;

  @AutoMap()
  pgRefundId: string;

  @AutoMap()
  refundPercentage: number;

  @AutoMap()
  amountRefunded: number;

  @AutoMap()
  status: RefundStatusType;

  @AutoMap()
  refundNumber: string;

  userId: string;

  userName: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  updatedAt: Date;

  refundType: RefundType;

  error: string | any;
}
