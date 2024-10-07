import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { BookingModule } from '../booking/booking.module';
import { ProductModule } from '../product/product.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderMapperProfile } from './order.mapper';
import { ExperienceModule } from '../experience/experience.module';
import { TrainingModule } from '../training/training.module';
import { CompanyModule } from '../company/company.module';
import { Order, OrderHistory } from '../entities';
import { OrderRepository } from 'src/repositories/order.repository';
import { RazorPayConfigModule } from 'src/config/razorpay/config.module';
import { RazorPayConfigService } from 'src/config/razorpay/config.service';
import { RazorpayModule } from '../razorpay/razorpay.module';
import { OrderHistoryRepository } from 'src/repositories/order-history.repository';
import { PdfModule } from '../pdf/pdf.module';
import { UserModule } from '../user/user.module';
import { AppConfigModule } from 'src/config/app/config.module';
import { SchedularModule } from '../schedular/schedular.module';
import { WaitlistModule } from '../waitlist/waitlist.module';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forFeature([Order, OrderHistory]),
    AdminModule,
    BookingModule,
    ProductModule,
    ExperienceModule,
    TrainingModule,
    CompanyModule,
    PdfModule,
    UserModule,
    RazorpayModule.forRootAsync({
      imports: [RazorPayConfigModule],
      inject: [RazorPayConfigService],
      useFactory: (configService: RazorPayConfigService) => ({
        keyId: configService.keyId,
        keySecret: configService.keySecret,
        sigSecret: configService.sigSecret,
      }),
    }),
    SchedularModule,
    WaitlistModule,
  ],
  providers: [
    OrderMapperProfile,
    { provide: 'OrderServiceInterface', useClass: OrderService },
    OrderRepository,
    OrderHistoryRepository,
  ],
  controllers: [OrderController],
})
export class OrderModule {}
