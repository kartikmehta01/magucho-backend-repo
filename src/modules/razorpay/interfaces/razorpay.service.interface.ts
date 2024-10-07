import { Refunds } from 'razorpay/dist/types/refunds';
import { RPRefundErrorResponseDto } from '../dto/rp-refund-error-response.dto';

export interface RazorpayServiceInterface {
  createOrder(amount: number, bookingNo: string, currency: string);
  validateWebhook(reqBody: any, signature: string): boolean;
  refundPayment(
    paymentId: string,
    amount: number,
    refundId: string,
    bookingNo: string,
  ): Promise<Refunds.RazorpayRefund | RPRefundErrorResponseDto>;
}
