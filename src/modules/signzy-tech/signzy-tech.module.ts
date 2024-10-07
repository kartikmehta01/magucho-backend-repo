import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { AppConfigModule } from 'src/config/app/config.module';
import { KycConfigModule } from 'src/config/kyc/config.module';
import { KycConfigService } from 'src/config/kyc/config.service';
import { SignzyTechService } from './signzy-tech.service';

@Module({
  imports: [
    AppConfigModule,
    KycConfigModule,
    HttpModule.registerAsync({
      imports: [KycConfigModule],
      useFactory: (config: KycConfigService) => ({
        baseURL: config.signzyTechUrl,
        headers: {
          'Content-Type': 'application/json',
          Authorization: config.signzyTechAccessToken,
          Authority: 'preproduction.signzy.tech',
          // Add other common headers as needed
        },
      }),
      inject: [KycConfigService],
    }),
  ],
  providers: [SignzyTechService],
  exports: [SignzyTechService],
})
export class SignzyTechModule {}
