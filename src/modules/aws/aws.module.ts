import { Module } from '@nestjs/common';
import { AWSController } from './aws.controller';
import { S3SignedUrlService } from './s3signedUrl.service';
import { ConfigurableModuleClass } from './aws.module-definition';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    controllers: [AWSController],
    providers: [S3SignedUrlService],
    exports: [S3SignedUrlService],
})
export class AWSModule extends ConfigurableModuleClass { }
