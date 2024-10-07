import { Module, forwardRef } from '@nestjs/common';
import { KycService } from './kyc.service';
import { KycController } from './kyc.controller';
import { KycMapperProfile } from './kyc.mapper';
import { CompanyModule } from '../company/company.module';
import { ConfigService } from '@nestjs/config';
import { AppConfigService } from 'src/config/app/config.service';
import { AppConfigModule } from 'src/config/app/config.module';
import { UserModule } from '../user/user.module';
import { TextlocalModule } from '../textlocal/textlocal.module';
import { TextlocalService } from '../textlocal/textlocal.service';
import { TextlocalConfigModule } from 'src/config/textlocal/config.module';
import { TextlocalServiceMock } from '../textlocal/textlocal.service.mock';
import { EncryptionService } from './encryption.service';
import { EncryptionConfigModule } from 'src/config/encryption/config.module';
import { SignzyAppModule } from '../signzy-app/signzy-app.module';
import { SignzyTechModule } from '../signzy-tech/signzy-tech.module';
import { BankVerification } from '../entities';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankVerificationRepository } from 'src/repositories/bank-verification.repository';
import { PhoneVerification } from './entities/phone-verification.entity';
import { PhoneVerificationRepository } from 'src/repositories/phone-verification.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([BankVerification, PhoneVerification]),
    forwardRef(() => CompanyModule),
    forwardRef(() => UserModule),
    AppConfigModule,
    TextlocalModule,
    TextlocalConfigModule,
    EncryptionConfigModule,
    SignzyAppModule,
    SignzyTechModule,
  ],
  controllers: [KycController],
  providers: [
    KycMapperProfile,
    { provide: 'KycServiceInterface', useClass: KycService },
    {
      provide: 'TextlocalServiceInterface',
      useFactory: (
        service: AppConfigService,
        prodService: TextlocalService,
        devService: TextlocalServiceMock,
      ) => {
        return service.env == 'production' ? prodService : devService;
      },
      inject: [AppConfigService, TextlocalService, TextlocalServiceMock],
    },
    EncryptionService,
    BankVerificationRepository,
    PhoneVerificationRepository,
    // { provide: 'SurepassServiceInterface', useClass: SurepassServiceMock },
  ],
  exports: [
    { provide: 'KycServiceInterface', useClass: KycService },
    BankVerificationRepository,
    PhoneVerificationRepository,
  ],
})
export class KycModule {}
