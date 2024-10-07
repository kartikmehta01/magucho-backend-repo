import { Module } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { AWSModule } from '../aws/aws.module';
import { AWSConfigModule } from 'src/config/aws/config.module';
import { AWSConfigService } from 'src/config/aws/config.service';

@Module({
  imports: [
    AWSModule.forRootAsync({
      imports: [AWSConfigModule],
      inject: [AWSConfigService],
      useFactory: (configService: AWSConfigService) => ({
        region: configService.region,
        keyId: configService.keyId,
        keySecret: configService.keySecret,
        privateBucketName: configService.privateBucketName,
        publicBucketName: configService.publicBucketName,
      }),
    }),
  ],
  controllers: [],
  providers: [{ provide: 'PdfServiceInterface', useClass: PdfService }],
  exports: [{ provide: 'PdfServiceInterface', useClass: PdfService }],
})
export class PdfModule {}
