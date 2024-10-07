import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
/**
 * Service dealing with app config based operations.
 *
 * @class
 */
@Injectable()
export class QueueConfigService {
  constructor(private configService: ConfigService) {}
  get region(): string {
    return this.configService.get<string>('queue.region');
  }
  get accessKeyId(): string {
    return this.configService.get<string>('queue.accessKeyId');
  }
  get secretAccessKey(): string {
    return this.configService.get<string>('queue.secretAccessKey');
  }
  get queueName(): string {
    return this.configService.get<string>('queue.queueName');
  }
  get queueUrl(): string {
    return this.configService.get<string>('queue.queueUrl');
  }
}
