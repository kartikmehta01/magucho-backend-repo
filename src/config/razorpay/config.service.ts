import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
/**
 * Service dealing with app config based operations.
 *
 * @class
 */
@Injectable()
export class RazorPayConfigService {
  constructor(private configService: ConfigService) {}
  get keyId(): string {
    return this.configService.get<string>('razorpay.keyId');
  }
  get keySecret(): string {
    return this.configService.get<string>('razorpay.keySecret');
  }
  get sigSecret(): string {
    return this.configService.get<string>('razorpay.sigSecret');
  }
}
