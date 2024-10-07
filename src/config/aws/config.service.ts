import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
/**
 * Service dealing with app config based operations.
 *
 * @class
 */
@Injectable()
export class AWSConfigService {
    constructor(private configService: ConfigService) { }
    get region(): string {
        return this.configService.get<string>('aws.region');
    }
    get keyId(): string {
        return this.configService.get<string>('aws.keyId');
    }
    get keySecret(): string {
        return this.configService.get<string>('aws.keySecret');
    }
    get privateBucketName(): string {
        return this.configService.get<string>('aws.privateBucketName');
    }
    get publicBucketName(): string {
        return this.configService.get<string>('aws.publicBucketName');
    }
}
