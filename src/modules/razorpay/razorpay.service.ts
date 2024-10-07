import { Inject, Injectable } from '@nestjs/common';
import Razorpay = require('razorpay');
const {
  validateWebhookSignature,
} = require('razorpay/dist/utils/razorpay-utils');
import { MODULE_OPTIONS_TOKEN } from './razorpay.module-definition';
import { RazorpayModuleOptions } from './interfaces/razorpayOptions.interface';
import { RazorpayServiceInterface } from './interfaces/razorpay.service.interface';
import { RPRefundErrorResponseDto } from './dto/rp-refund-error-response.dto';

@Injectable()
export class RazorpayService implements RazorpayServiceInterface {
  public readonly razorpay: Razorpay;
  constructor(
    @Inject(MODULE_OPTIONS_TOKEN) private options: RazorpayModuleOptions,
  ) {
    this.razorpay = new Razorpay({
      key_id: this.options.keyId,
      key_secret: this.options.keySecret,
    });
  }

  async createOrder(
    amount: number,
    bookingNo: string,
    currency: string = 'INR',
  ) {
    const nonDecimalAmount = Math.floor(amount * 100);
    const result = await this.razorpay.orders.create({
      amount: nonDecimalAmount,
      currency,
      receipt: bookingNo,
    });
    if (result) {
      console.log('order', result);
    }
    return result;
  }

  async refundPayment(
    paymentId: string,
    refundAmount: number,
    receiptNumber: string,
    bookingNo: string,
  ) {
    try {
      const nonDecimalAmount = Math.floor(refundAmount * 100);
      const result = await this.razorpay.payments.refund(paymentId, {
        amount: nonDecimalAmount,
        speed: 'normal',
        receipt: receiptNumber, //change this to refund id (system generated)
        notes: {
          bookingNo,
        },
      });
      if (result) {
        console.log('refund', result);
      }
      return result;
    } catch (error) {
      console.log('refund error', error);
      return error as RPRefundErrorResponseDto;
    }
  }

  validateWebhook(reqBody: any, signature: string): boolean {
    return validateWebhookSignature(
      JSON.stringify(reqBody),
      signature,
      this.options.sigSecret,
    );
  }
}
