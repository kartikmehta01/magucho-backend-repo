import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductRepository } from 'src/repositories/product.repository';
import { ProductImagesRepository } from 'src/repositories/product-images.repository';
import { ProductInfoSectionsRepository } from 'src/repositories/product-info-sections.repository';
import { ProductController } from './product.controller';
import { ProductMapperProfile } from './product.mapper';
import { ProductService } from './product.service';
import { ProductDocsRepository } from 'src/repositories/product-doc.repository';
import { ProductServiceLocationRepository } from 'src/repositories/product-service-location.repository';
import { ProductWishlistRepository } from 'src/repositories/product-wishlist.repository';
import {
  Product,
  ProductImage,
  ProductDoc,
  ProductServiceLocation,
  ProductInfoSection,
  ProductSchedule,
  ProductWishlist,
  ProductReview,
  ProductReviewRating,
  ProductRatingAttribute,
  ProductBookingSchedule,
  ProductPriceOption,
} from '../entities';
import { ProductReviewRepository } from 'src/repositories/product-review.repository';
import { ProductRatingAttributeRepository } from 'src/repositories/product-rating-attribute.repository';
import { ProductScheduleRepository } from 'src/repositories/product-schedule.repository';
import { ProductPriceOptionRepository } from 'src/repositories/product-price-options.repository';
import { ProductReferral } from './entities/product-referral.entity';
import { ProductReferralRepository } from 'src/repositories/product-referral.repository';
import { ProductRatingStats } from './entities/product-rating-stats.entity';
import { ProductRatingStatsRepository } from 'src/repositories/product-rating-stats.repository';
import { UserModule } from '../user/user.module';
import { ProductRefundPolicy } from './entities/product-refund-policy.entity';
import { ProductRefundPolicyRepository } from 'src/repositories/product-refund-policy.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductImage,
      ProductInfoSection,
      ProductDoc,
      ProductServiceLocation,
      ProductSchedule,
      ProductWishlist,
      ProductReview,
      ProductReviewRating,
      ProductRatingAttribute,
      // ProductBookingSchedule,
      ProductRatingStats,
      ProductBookingSchedule,
      ProductPriceOption,
      ProductReferral,
      ProductRefundPolicy,
    ]),
    forwardRef(() => UserModule),
  ],
  controllers: [ProductController],
  providers: [
    ProductMapperProfile,
    // { provide: 'ProductRepositoryInterface', useClass: ProductRepository },
    ProductRepository,
    ProductImagesRepository,
    ProductInfoSectionsRepository,
    ProductDocsRepository,
    ProductServiceLocationRepository,
    ProductScheduleRepository,
    ProductPriceOptionRepository,
    ProductWishlistRepository,
    ProductReviewRepository,
    ProductRatingAttributeRepository,
    ProductRatingStatsRepository,
    ProductReferralRepository,
    ProductRefundPolicyRepository,
    {
      provide: 'ProductServiceInterface',
      useClass: ProductService,
    },
  ],
  exports: [
    // what to export? to decide if required

    {
      provide: 'ProductServiceInterface',
      useClass: ProductService,
    },
    ProductRepository,
    ProductImagesRepository,
    ProductInfoSectionsRepository,
    ProductDocsRepository,
    ProductServiceLocationRepository,
    ProductWishlistRepository,
    ProductReviewRepository,
    ProductRatingAttributeRepository,
    ProductRepository,
    ProductScheduleRepository,
    ProductPriceOptionRepository,
    ProductReferralRepository,
  ],
})
export class ProductModule {}
