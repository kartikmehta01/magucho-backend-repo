import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
/**
 * Service dealing with app config based operations.
 *
 * @class
 */
@Injectable()
export class EncryptionConfigService {
  constructor(private configService: ConfigService) {}
  get encryptionKey(): string {
    return this.configService.get<string>('encryption.encryptionKey');
  }
  get hmacKey(): string {
    return this.configService.get<string>('encryption.hmacKey');
  }
}
