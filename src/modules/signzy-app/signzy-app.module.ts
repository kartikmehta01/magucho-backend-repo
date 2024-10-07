import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { KycConfigModule } from 'src/config/kyc/config.module';
import { KycConfigService } from 'src/config/kyc/config.service';
import { SignzyAppService } from './signzy-app.service';
import { AppConfigModule } from 'src/config/app/config.module';

@Module({
  imports: [
    AppConfigModule,
    HttpModule.registerAsync({
      imports: [KycConfigModule],
      useFactory: (config: KycConfigService) => ({
        baseURL: config.signzyAppUrl,
        headers: {
          'Content-Type': 'application/json',
          Authorization: config.signzyAppAccessToken,
          // Add other common headers as needed
        },
      }),
      inject: [KycConfigService],
    }),
  ],
  providers: [SignzyAppService],
  exports: [SignzyAppService],
})
export class SignzyAppModule {}
