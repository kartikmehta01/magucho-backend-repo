import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupportRequest } from '../entities';
import { SupportRequestRepository } from 'src/repositories/support-request.repository';
import { SupportRequestController } from './support-request.controller';
import { SupportRequestService } from './support-request.service';
import { ConciergeRequestRepository } from 'src/repositories/concierge-request.repository';
import { ConciergeRequest } from './entities/concierge-request.entity';
import { SupportMapperProfile } from './support.mapper';
import { KycModule } from '../kyc/kyc.module';
import { RecaptchaConfigModule } from 'src/config/recaptcha/config.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    TypeOrmModule.forFeature([SupportRequest, ConciergeRequest]),
    KycModule,
    RecaptchaConfigModule,
    HttpModule,
  ],
  controllers: [SupportRequestController],
  providers: [
    SupportMapperProfile,
    {
      provide: 'SupportRequestRepositoryInterface',
      useClass: SupportRequestRepository,
    },
    {
      provide: 'SupportRequestServiceInterface',
      useClass: SupportRequestService,
    },
    ConciergeRequestRepository,
  ],
})
export class SupportRequestModule {}
