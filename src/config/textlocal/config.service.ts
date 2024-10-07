import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
/**
 * Service dealing with app config based operations.
 *
 * @class
 */
@Injectable()
export class TextlocalConfigService {
  constructor(private configService: ConfigService) {}
  get baseUrl(): string {
    return this.configService.get<string>('textlocal.baseURL');
  }
  get accessToken(): string {
    return this.configService.get<string>('textlocal.accessToken');
  }
}
