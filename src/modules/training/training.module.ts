import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrainingRepository } from 'src/repositories/training.repository';
import { TrainingImagesRepository } from 'src/repositories/training-images.repository';
import { TrainingInfoSectionsRepository } from 'src/repositories/training-info-sections.repository';

import { TrainingController } from './training.controller';
import { TrainingImage } from './entities/training-image.entity';
import { TrainingInfoSection } from './entities/training-info-section.entity';

import { Training } from './entities/training.entity';

import { TrainingMapperProfile } from './training.mapper';
import { TrainingService } from './training.service';
import { TrainingDoc } from './entities/training-doc.entity';
import { TrainingDocsRepository } from 'src/repositories/training-doc.repository';
import { TrainingLocationsRepository } from 'src/repositories/training-locations.repository';
import { TrainingLocation } from './entities/training-location.entity';
import { TrainingWishlist } from './entities/training-wishlist.entity';
import { TrainingReview } from './entities/training-review.entity';
import { TrainingReviewRating } from './entities/training-review-rating.entity';
import { TrainingRatingAttribute } from './entities/training-rating-attribute.entity';
import { TrainingWishlistRepository } from 'src/repositories/training-wishlist.repository';
import { TrainingRatingAttributeRepository } from 'src/repositories/training-rating-attribute.repository';
import { TrainingReviewRepository } from 'src/repositories/training-review.repository';
import {
  TrainingCustomPrice,
  TrainingCustomSlot,
  TrainingPriceOption,
  TrainingSchedule,
  TrainingSlotOption,
  TrainingStatusHistory,
} from '../entities';
import { TrainingPriceOptionRepository } from 'src/repositories/training-price-options.repository';
import { TrainingReferral } from './entities/training-referral.entity';
import { TrainingReferralRepository } from 'src/repositories/training-referral.repository';
import { TrainingRatingStats } from './entities/training-rating-stats.entity';
import { TrainingRatingStatsRepository } from 'src/repositories/training-rating-stats.repository';
import { TrainingSlotOptionRepository } from 'src/repositories/training-slot-options.repository';
import { TrainingScheduleRepository } from 'src/repositories/training-schedule.repository';
import { UserModule } from '../user/user.module';
import { TrainingCustomSlotRepository } from 'src/repositories/training-custom-slot.repository';
import { BookingModule } from '../booking/booking.module';
import { TrainingRefundPolicy } from './entities/training-refund-policy.entity';
import { TrainingRefundPolicyRepository } from 'src/repositories/training-refund-policy.repository';
import { TrainingStatusHistoryRepository } from 'src/repositories/training-status-history.repository';
import { TrainingCustomPriceRepository } from 'src/repositories';
import { AppConfigModule } from 'src/config/app/config.module';
import { SchedularModule } from '../schedular/schedular.module';
import { WaitlistModule } from '../waitlist/waitlist.module';

@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forFeature([
      Training,
      TrainingImage,
      TrainingInfoSection,
      TrainingDoc,
      TrainingLocation,
      TrainingWishlist,
      TrainingReview,
      TrainingReviewRating,
      TrainingRatingAttribute,
      TrainingRatingStats,
      TrainingPriceOption,
      TrainingSlotOption,
      TrainingSchedule,
      TrainingCustomSlot,
      TrainingCustomPrice,
      TrainingReferral,
      TrainingRefundPolicy,
      TrainingStatusHistory,
    ]),
    forwardRef(() => BookingModule),
    forwardRef(() => UserModule),
    WaitlistModule,
    SchedularModule,
  ],
  controllers: [TrainingController],
  providers: [
    TrainingMapperProfile,
    // { provide: 'TrainingRepositoryInterface', useClass: TrainingRepository },
    TrainingRepository,
    TrainingImagesRepository,
    TrainingInfoSectionsRepository,
    TrainingDocsRepository,
    TrainingLocationsRepository,
    TrainingWishlistRepository,
    TrainingReviewRepository,
    TrainingRatingAttributeRepository,
    TrainingRatingStatsRepository,
    TrainingPriceOptionRepository,
    TrainingReferralRepository,
    TrainingSlotOptionRepository,
    TrainingScheduleRepository,
    TrainingCustomSlotRepository,
    TrainingCustomPriceRepository,
    TrainingRefundPolicyRepository,
    TrainingStatusHistoryRepository,
    {
      provide: 'TrainingServiceInterface',
      useClass: TrainingService,
    },
  ],
  exports: [
    // what to export? to decide if required

    {
      provide: 'TrainingServiceInterface',
      useClass: TrainingService,
    },
    TrainingRepository,
    TrainingImagesRepository,
    TrainingInfoSectionsRepository,
    TrainingDocsRepository,
    TrainingLocationsRepository,
    TrainingWishlistRepository,
    TrainingReviewRepository,
    TrainingRatingAttributeRepository,
    TrainingPriceOptionRepository,
    TrainingScheduleRepository,
    TrainingCustomSlotRepository,
    TrainingCustomPriceRepository,
    TrainingReferralRepository,
    TrainingRefundPolicyRepository,
  ],
})
export class TrainingModule {}
