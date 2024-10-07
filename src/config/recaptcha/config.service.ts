import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
/**
 * Service dealing with app config based operations.
 *
 * @class
 */
@Injectable()
export class RecaptchaConfigService {
  constructor(private configService: ConfigService) {}
  get secretKey(): string {
    return this.configService.get<string>('recaptcha.secretKey');
  }
  get verifyUrl(): string {
    return this.configService.get<string>('recaptcha.verifyUrl');
  }
  get frontEndUrl(): string {
    return this.configService.get<string>('recaptcha.frontEndUrl');
  }
  get vendorPortalUrl(): string {
    return this.configService.get<string>('recaptcha.vendorPortalUrl');
  }
  get adminPortalUrl(): string {
    return this.configService.get<string>('recaptcha.adminPortalUrl');
  }
}
