import { RPFailedPaymentPayload } from './rp-failed-payment-response.dto';
import { RPSuccessOrderPayload } from './rp-success-order-response.dto';

export class RazorPayResponseDto {
  entity: string;
  account_id: string;
  event: string;
  contains: string[];
  payload: RPSuccessOrderPayload | RPFailedPaymentPayload;
  created_at: number;
}
