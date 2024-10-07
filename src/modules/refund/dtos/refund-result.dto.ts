import { Refunds } from 'razorpay/dist/types/refunds';
import { RefundStatusType } from 'src/common/types/refund-status.type';
import { RPRefundErrorResponseDto } from 'src/modules/razorpay/dto/rp-refund-error-response.dto';
import { RefundEntity } from 'src/modules/razorpay/dto/rp-success-order-response.dto';

export class RefundResultDto {
  status: RefundStatusType;
  error?: RPRefundErrorResponseDto;
  success?: Refunds.RazorpayRefund | RefundEntity;
}

// TODO: No need. This is exactly same as RPRefundErrorResponseDto.error
