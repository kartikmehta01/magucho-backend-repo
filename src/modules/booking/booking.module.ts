import { Module, forwardRef } from '@nestjs/common';
import { BookingController } from './booking.controller';
import {
  Booking,
  BookingExperienceOption,
  BookingExperienceSchedule,
  BookingHistory,
  BookingStatus,
  BookingTotal,
  BookingTrainingOption,
  BookingTrainingSchedule,
  ProductBookingSchedule,
  TaxSlab,
} from '../entities';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingRepository } from 'src/repositories/booking.repository';
import { BookingService } from './booking.service';
import { BookingMapperProfile } from './booking.mapper';
import { BookingExperienceOptionRepository } from 'src/repositories/booking-experience-option.repository';
import { BookingExperienceScheduleRepository } from 'src/repositories/booking-experience-schedule.repository';
import { BookingTrainingOptionRepository } from 'src/repositories/booking-training-option.repository';
import { BookingTrainingScheduleRepository } from 'src/repositories/booking-training-schedule.repository';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { UserModule } from '../user/user.module';
import { BookingHistoryRepository } from 'src/repositories/booking-history.repository';
import { BookingStatusRepository } from 'src/repositories/booking-status.repository';
import { TaxSlabRepository } from 'src/repositories/tax-slab.repository';
import { RefundModule } from '../refund/refund.module';
import { BookingRefundPolicyRepository } from 'src/repositories/booking-refund-policy.repository';
import { BookingRefundPolicy } from './entities/booking-refund-policy.entity';
import { BookingTotalRepository } from 'src/repositories/booking-total.repository';
import { AppConfigModule } from 'src/config/app/config.module';
import { SchedularModule } from '../schedular/schedular.module';
import { WaitlistModule } from '../waitlist/waitlist.module';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forFeature([
      Booking,
      ProductBookingSchedule,
      BookingExperienceOption,
      BookingExperienceSchedule,
      BookingTrainingOption,
      BookingTrainingSchedule,
      BookingHistory,
      BookingTotal,
      BookingStatus,
      BookingRefundPolicy,
      TaxSlab,
    ]),
    forwardRef(() => TrainingModule),
    forwardRef(() => ExperienceModule),
    forwardRef(() => UserModule),
    forwardRef(() => RefundModule),
    WaitlistModule,
    SchedularModule,
  ],
  providers: [
    BookingMapperProfile,
    BookingRepository,
    BookingTrainingOptionRepository,
    BookingTrainingScheduleRepository,
    BookingExperienceOptionRepository,
    BookingExperienceScheduleRepository,
    BookingHistoryRepository,
    BookingTotalRepository,
    BookingStatusRepository,
    BookingRefundPolicyRepository,
    TaxSlabRepository,
    { provide: 'BookingServiceInterface', useClass: BookingService },
  ],
  exports: [
    { provide: 'BookingServiceInterface', useClass: BookingService },
    BookingRepository,
    BookingHistoryRepository,
    BookingStatusRepository,
    BookingTrainingScheduleRepository,
    BookingExperienceScheduleRepository,
    BookingTrainingOptionRepository,
    BookingExperienceOptionRepository,
    TaxSlabRepository,
  ],
  controllers: [BookingController],
})
export class BookingModule {}
