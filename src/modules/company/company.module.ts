import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Booking,
  Company,
  CompanyAddress,
  CompanyBankAccount,
} from '../entities';
import { CompanyRepository } from 'src/repositories/company.repository';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { CompanyMapperProfile } from './company.mapper';
import { VendorModule } from '../vendor/vendor.module';
import { UserModule } from '../user/user.module';
import { CompanyAddressRepository } from 'src/repositories';
import { CompanyAddressService } from './company-address.service';
import { CompanyVerification } from './entities/company-verification.entity';
import { CompanyVerificationRepository } from 'src/repositories/company-verification.repository';
import { ProductModule } from '../product/product.module';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { CompanyContact } from './entities/company-contact.entity';
import { CompanyContactRepository } from 'src/repositories/company-contact.repository';
import { CompanyBankAccountRepository } from 'src/repositories/company-bank-account.repository';
import { CompanyRatingsView } from './entities/company-ratings-view.entity';
import { CompanyRatingsViewRepository } from 'src/repositories/company-ratings-view.repository';
import { BookingModule } from '../booking/booking.module';
import { AppConfigModule } from 'src/config/app/config.module';
import { SchedularModule } from '../schedular/schedular.module';
import { KycModule } from '../kyc/kyc.module';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forFeature([
      Company,
      CompanyAddress,
      CompanyContact,
      CompanyVerification,
      CompanyBankAccount,
      CompanyRatingsView,
    ]),
    forwardRef(() => VendorModule),
    forwardRef(() => UserModule),
    forwardRef(() => KycModule),
    BookingModule,
    ProductModule,
    TrainingModule,
    ExperienceModule,
    SchedularModule,
  ],
  controllers: [CompanyController],
  providers: [
    CompanyMapperProfile,
    { provide: 'CompanyRepositoryInterface', useClass: CompanyRepository },
    { provide: 'CompanyServiceInterface', useClass: CompanyService },
    {
      provide: 'CompanyAddressRepositoryInterface',
      useClass: CompanyAddressRepository,
    },
    {
      provide: 'CompanyAddressServiceInterface',
      useClass: CompanyAddressService,
    },
    CompanyRepository,
    CompanyAddressRepository,
    CompanyContactRepository,
    CompanyVerificationRepository,
    CompanyBankAccountRepository,
    CompanyRatingsViewRepository,
  ],
  exports: [
    { provide: 'CompanyServiceInterface', useClass: CompanyService },
    {
      provide: 'CompanyAddressServiceInterface',
      useClass: CompanyAddressService,
    },
    { provide: 'CompanyRepositoryInterface', useClass: CompanyRepository },
    CompanyRepository,
    CompanyContactRepository,
    CompanyAddressRepository,
    CompanyVerificationRepository,
  ],
})
export class CompanyModule {}
