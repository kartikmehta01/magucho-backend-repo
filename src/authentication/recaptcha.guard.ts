import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { RecaptchaConfigService } from 'src/config/recaptcha/config.service';
import { HttpService } from '@nestjs/axios';
import { catchError, firstValueFrom } from 'rxjs';

@Injectable()
export class RecaptchaGuard implements CanActivate {
  constructor(
    private readonly recaptchaConfigService: RecaptchaConfigService,
    private readonly httpService: HttpService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['x-recaptcha-token'];

    if (!token) {
      throw new BadRequestException('Recaptcha token is required');
    }

    return await this.verifyRecaptcha(token);
  }

  private async verifyRecaptcha(token: string): Promise<boolean> {
    const secretKey = this.recaptchaConfigService.secretKey;
    const verifyUrl = this.recaptchaConfigService.verifyUrl;
    const frontEndUrl = this.recaptchaConfigService.frontEndUrl;
    const vendorPortalUrl = this.recaptchaConfigService.vendorPortalUrl;
    const adminPortalUrl = this.recaptchaConfigService.adminPortalUrl;

    // Only for Testing from PostMan
    if (token === secretKey) {
      return true;
    }

    // Get the hostname from the front end URL
    const allowedHostnames: string[] = [
      new URL(frontEndUrl).hostname,
      new URL(vendorPortalUrl).hostname,
      new URL(adminPortalUrl).hostname,
      `www.${new URL(frontEndUrl).hostname}`,
    ];

    // Get the response data from observable
    const response = await firstValueFrom(
      this.httpService
        .post(verifyUrl, null, {
          params: {
            secret: secretKey,
            response: token,
          },
        })
        .pipe(
          catchError((error) => {
            Logger.debug('Error verifying reCAPTCHA:', error);
            console.error('Error verifying reCAPTCHA:', error);
            throw new Error('Error verifying reCAPTCHA');
          }),
        ),
    );

    const { success, hostname } = response.data;

    if (!success) {
      console.log('Invalid captcha response -->', response.data);
      throw new BadRequestException('Invalid captcha');
    }
    console.log('hostname:', hostname, ' allowedHostnames:', allowedHostnames);

    if (!allowedHostnames.includes(hostname)) {
      throw new BadRequestException('Invalid hostname');
    }

    return true;
  }
}
