import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { CategoryService } from '../admin/services/category/category.service';
import { ServiceLocationService } from '../admin/services/location/service-location.service';
import { HomeController } from './home.controller';
import { CheckoutService } from './checkout.service';
import { BookingModule } from '../booking/booking.module';
import { ProductModule } from '../product/product.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebsiteSearchView } from './entities/website-search-view.entity';
import { WebsiteSearchViewRepository } from 'src/repositories/website-search-view.repository';
import { HomeService } from './home.service';
import { HomeMapperProfile } from './home.mapper';
import { ExperienceModule } from '../experience/experience.module';
import { TrainingModule } from '../training/training.module';
import { CompanyModule } from '../company/company.module';
import { RazorPayConfigModule } from 'src/config/razorpay/config.module';
import { RazorPayConfigService } from 'src/config/razorpay/config.service';
import { RazorpayModule } from '../razorpay/razorpay.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WebsiteSearchView]),
    AdminModule,
    BookingModule,
    ProductModule,
    ExperienceModule,
    TrainingModule,
    CompanyModule,
    ExperienceModule,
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
    HomeMapperProfile,
    WebsiteSearchViewRepository,
    { provide: 'CheckoutServiceInterface', useClass: CheckoutService },
    { provide: 'HomeServiceInterface', useClass: HomeService },
  ],
  controllers: [HomeController],
})
export class HomeModule {}
