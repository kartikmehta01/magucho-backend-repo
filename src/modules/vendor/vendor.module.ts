import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company, VendorRequest } from '../entities';
import { VendorRequestRepository } from 'src/repositories/vendor-request.repository';
import { VendorController } from './vendor.controller';
import { VendorService } from './vendor.service';
import { VendorMapperProfile } from './vendor.mapper';
import { UserService } from '../user/users.service';
import { UserModule } from '../user/user.module';
import { ReferralView } from './entities/referral-view.entity';
import { ReferralViewRepository } from 'src/repositories/referral-view.repository';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { ProductModule } from '../product/product.module';
import { ReferralHistory } from './entities/referral-history.entity';
import { ReferralHistoryRepository } from 'src/repositories/referral-history.repository';
import { KycModule } from '../kyc/kyc.module';
import { CompanyModule } from '../company/company.module';
import { RecaptchaConfigModule } from 'src/config/recaptcha/config.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    TypeOrmModule.forFeature([VendorRequest, ReferralView, ReferralHistory]),
    CompanyModule,
    KycModule,
    RecaptchaConfigModule,
    HttpModule,
    forwardRef(() => UserModule),
    TrainingModule,
    ExperienceModule,
    ProductModule,
  ],
  controllers: [VendorController],
  providers: [
    VendorMapperProfile,
    {
      provide: 'VendorRequestRepositoryInterface',
      useClass: VendorRequestRepository,
    },
    {
      provide: 'VendorServiceInterface',
      useClass: VendorService,
    },
    ReferralViewRepository,
    ReferralHistoryRepository,
  ],
  exports: [
    {
      provide: 'VendorRequestRepositoryInterface',
      useClass: VendorRequestRepository,
    },
    {
      provide: 'VendorServiceInterface',
      useClass: VendorService,
    },
    ReferralViewRepository,
  ],
})
export class VendorModule {}
