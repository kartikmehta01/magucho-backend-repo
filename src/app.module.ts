import {
  MiddlewareConsumer,
  Module,
  NestModule,
  ValidationPipe,
} from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from './config/app/config.module';
import { DbConfigModule } from './config/database/config.module';
import { DatabaseProviderModule } from './providers/database/provider.module';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './authentication/auth.module';
import { JwtConfigModule } from './config/jwt/config.module';
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { TransformationInterceptor } from './common/interceptors/response.interceptor';
import { JoiPipeModule } from 'nestjs-joi';
import { AutomapperProviderModule } from './providers/mapper/provider.module';
// import { ListingModule } from './modules/listing/listing.module';
import { VendorModule } from './modules/vendor/vendor.module';
import { SupportRequestModule } from './modules/support/support-request.module';
import { FaqModule } from './modules/pages/faq/faq.module';
import { TrainingModule } from './modules/training/training.module';
import { ExperienceModule } from './modules/experience/experience.module';
import { AdminModule } from './modules/admin/admin.module';
import { ProductModule } from './modules/product/product.module';
import { CompanyModule } from './modules/company/company.module';
import { HomeModule } from './modules/home/home.module';
import { BookingModule } from './modules/booking/booking.module';
import { KycModule } from './modules/kyc/kyc.module';
import { TextlocalModule } from './modules/textlocal/textlocal.module';
import { CertificateModule } from './modules/certificate/certificate.module';
import { OrderModule } from './modules/order/order.module';
import { AWSModule } from './modules/aws/aws.module';
import { AWSConfigModule } from './config/aws/config.module';
import { AWSConfigService } from './config/aws/config.service';
import { PdfModule } from './modules/pdf/pdf.module';
import { RefundModule } from './modules/refund/refund.module';
import { PayoutModule } from './modules/payout/payout.module';
//import { CurrentUserProvider } from './providers/user/currentUser.provider';
import { SignzyAppModule } from './modules/signzy-app/signzy-app.module';
import { SignzyTechModule } from './modules/signzy-tech/signzy-tech.module';
import { InvoiceModule } from './modules/invoice/invoice.module';
import { QueueConfigModule } from './config/queue/config.module';
import { ProducerModule } from './providers/queue/producer/producer.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { WinstonModule } from 'nest-winston';
import logger, { logConfig } from './common/middleware/logger';
import { WaitlistModule } from './modules/waitlist/waitlist.module';

@Module({
  imports: [
    WinstonModule.forRootAsync({ useFactory: () => logConfig, inject: [] }),
    AppConfigModule,
    DbConfigModule,
    DatabaseProviderModule,
    AuthModule,
    BookingModule,
    UserModule,
    AdminModule,
    VendorModule,
    CompanyModule,
    ExperienceModule,
    ProductModule,
    JwtConfigModule,
    JoiPipeModule,
    AutomapperProviderModule,
    SupportRequestModule,
    TrainingModule,
    FaqModule,
    HomeModule,
    OrderModule,
    CertificateModule,
    WaitlistModule,
    KycModule,
    RefundModule,
    PayoutModule,
    InvoiceModule,
    TextlocalModule,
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
    PdfModule,
    QueueConfigModule,
    ProducerModule,
    SignzyAppModule,
    SignzyTechModule,
  ],
  controllers: [AppController],
  providers: [
    //  CurrentUserProvider,
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformationInterceptor,
    },
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
