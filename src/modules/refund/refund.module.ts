import { Module, forwardRef } from '@nestjs/common';
import { RefundController } from './refund.controller';
import { BookingModule } from '../booking/booking.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefundMapperProfile } from './refund.mapper';
import { RazorPayConfigModule } from 'src/config/razorpay/config.module';
import { RazorPayConfigService } from 'src/config/razorpay/config.service';
import { RazorpayModule } from '../razorpay/razorpay.module';
import { RefundService } from './refund.service';
import { Refund } from './entities/refund.entity';
import { RefundHistory } from './entities/refund-history.entity';
import { RefundRepository } from 'src/repositories/refund.repository';
import { RefundRequest } from './entities/refund-request.entity';
import { RefundRequestHistory } from './entities/refund-request-history.entity';
import { RefundRequestRepository } from 'src/repositories/refund-request.repository';
import { UserModule } from '../user/user.module';
import { RefundRequestHistoryRepository } from 'src/repositories/refund-request-history.repository';
import { AppConfigModule } from 'src/config/app/config.module';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forFeature([
      Refund,
      RefundHistory,
      RefundRequest,
      RefundRequestHistory,
    ]),
    forwardRef(() => BookingModule),
    forwardRef(() => UserModule),
    RazorpayModule.forRootAsync({
      imports: [RazorPayConfigModule],
      inject: [RazorPayConfigService],
      useFactory: (configService: RazorPayConfigService) => ({
        keyId: configService.keyId,
        keySecret: configService.keySecret,
        sigSecret: configService.sigSecret,
      }),
    }),
  ],
  providers: [
    RefundMapperProfile,
    { provide: 'RefundServiceInterface', useClass: RefundService },
    RefundRepository,
    RefundRequestRepository,
    RefundRequestHistoryRepository,
  ],
  exports: [
    { provide: 'RefundServiceInterface', useClass: RefundService },
    RefundRepository,
  ],

  controllers: [RefundController],
})
export class RefundModule {}
