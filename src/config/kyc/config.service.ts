import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
/**
 * Service dealing with app config based operations.
 *
 * @class
 */
@Injectable()
export class KycConfigService {
  constructor(private configService: ConfigService) {}
  get signzyAppUrl(): string {
    return this.configService.get<string>('kyc.signzyAppUrl');
  }
  get signzyAppAccessToken(): string {
    return this.configService.get<string>('kyc.signzyAppAccessToken');
  }
  get signzyTechUrl(): string {
    return this.configService.get<string>('kyc.signzyTechUrl');
  }
  get signzyTechAccessToken(): string {
    return this.configService.get<string>('kyc.signzyTechAccessToken');
  }
  get signzyPatronId(): string {
    return this.configService.get<string>('kyc.signzyPatronId');
  }
}
