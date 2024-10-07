import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExperienceRepository } from 'src/repositories/experience.repository';
import { ExperienceImagesRepository } from 'src/repositories/experience-images.repository';
import { ExperienceInfoSectionsRepository } from 'src/repositories/experience-info-sections.repository';
import { ExperienceController } from './experience.controller';
import { ExperienceImage } from './entities/experience-image.entity';
import { ExperienceInfoSection } from './entities/experience-info-section.entity';
import { Experience } from './entities/experience.entity';
import { ExperienceMapperProfile } from './experience.mapper';
import { ExperienceService } from './experience.service';
import { ExperienceDoc } from './entities/experience-doc.entity';
import { ExperienceDocsRepository } from 'src/repositories/experience-doc.repository';
import { ExperienceLocationsRepository } from 'src/repositories/experience-locations.repository';
import { ExperienceLocation } from './entities/experience-location.entity';
import { ExperienceWishlist } from './entities/experience-wishlist.entity';
import { ExperienceWishlistRepository } from 'src/repositories/experience-wishlist.repository';
import { ExperienceReview } from './entities/experience-review.entity';
import { ExperienceReviewRating } from './entities/experience-review-rating.entity';
import { ExperienceRatingAttribute } from './entities/experience-rating-attribute.entity';
import { ExperienceReviewRepository } from 'src/repositories/experience-review.repository';
import { ExperienceRatingAttributeRepository } from 'src/repositories/experience-rating-attribute.repository';
import { ExperiencePriceOptionRepository } from 'src/repositories/experience-price-options.repository';
import {
  ExperienceCustomPrice,
  ExperienceCustomSlot,
  ExperiencePriceOption,
  ExperienceSchedule,
  ExperienceSlotOption,
  ExperienceStatusHistory,
} from '../entities';
import { ExperienceReferral } from './entities/experience-referral.entity';
import { ExperienceReferralRepository } from 'src/repositories/experience-referral.repository';
import { ExperienceRatingStats } from './entities/experience-rating-stats.entity';
import { ExperienceRatingStatsRepository } from 'src/repositories/experience-rating-stats.repository';
import { ExperienceSlotOptionRepository } from 'src/repositories/experience-slot-options.repository';
import { ExperienceScheduleRepository } from 'src/repositories/experience-schedule.repository';
import { UserModule } from '../user/user.module';
import { ExperienceCustomSlotRepository } from 'src/repositories/experience-custom-slot.repository';
import { BookingModule } from '../booking/booking.module';
import { ExperienceRefundPolicy } from './entities/experience-refund-policy.entity';
import { ExperienceRefundPolicyRepository } from 'src/repositories/experience-refund-policy.repository';
import { ExperienceStatusHistoryRepository } from 'src/repositories/experience-status-history.repository';
import { ExperienceCustomPriceRepository } from 'src/repositories';
import { AppConfigModule } from 'src/config/app/config.module';
import { SchedularModule } from '../schedular/schedular.module';
import { WaitlistModule } from '../waitlist/waitlist.module';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forFeature([
      Experience,
      ExperienceImage,
      ExperienceInfoSection,
      ExperienceDoc,
      ExperienceLocation,
      ExperienceWishlist,
      ExperienceReview,
      ExperienceReviewRating,
      ExperienceRatingAttribute,
      ExperienceRatingStats,
      ExperiencePriceOption,
      ExperienceSlotOption,
      ExperienceSchedule,
      ExperienceCustomSlot,
      ExperienceCustomPrice,
      ExperienceReferral,
      ExperienceRefundPolicy,
      ExperienceStatusHistory,
    ]),
    forwardRef(() => BookingModule),
    forwardRef(() => UserModule),
    WaitlistModule,
    SchedularModule,
  ],
  controllers: [ExperienceController],
  providers: [
    ExperienceMapperProfile,
    // { provide: 'ExperienceRepositoryInterface', useClass: ExperienceRepository },
    ExperienceRepository,
    ExperienceImagesRepository,
    ExperienceInfoSectionsRepository,
    ExperienceDocsRepository,
    ExperienceLocationsRepository,
    ExperienceWishlistRepository,
    ExperienceReviewRepository,
    ExperienceRatingAttributeRepository,
    ExperienceRatingStatsRepository,
    ExperiencePriceOptionRepository,
    ExperienceSlotOptionRepository,
    ExperienceScheduleRepository,
    ExperienceCustomSlotRepository,
    ExperienceCustomPriceRepository,
    ExperienceReferralRepository,
    ExperienceRefundPolicyRepository,
    ExperienceStatusHistoryRepository,
    {
      provide: 'ExperienceServiceInterface',
      useClass: ExperienceService,
    },
  ],
  exports: [
    // what to export? to decide if required

    {
      provide: 'ExperienceServiceInterface',
      useClass: ExperienceService,
    },
    ExperienceRepository,
    ExperienceImagesRepository,
    ExperienceInfoSectionsRepository,
    ExperienceDocsRepository,
    ExperienceLocationsRepository,
    ExperienceWishlistRepository,
    ExperienceReviewRepository,
    ExperienceRatingAttributeRepository,
    ExperiencePriceOptionRepository,
    ExperienceScheduleRepository,
    ExperienceCustomSlotRepository,
    ExperienceCustomPriceRepository,
    ExperienceReferralRepository,
    ExperienceRefundPolicyRepository,
  ],
})
export class ExperienceModule {}
