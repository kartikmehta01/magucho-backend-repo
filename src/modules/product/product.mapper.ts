/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  condition,
  createMap,
  forMember,
  ignore,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Injectable } from '@nestjs/common';
import slugify from 'slugify';
import { Range } from 'pg-range';
import { CreateProductDto } from './dtos/create-product.dto';
import { Product } from './entities/product.entity';
import { ViewProductDetailsDto } from './dtos/view-product-details.dto';
import { ProductImage } from './entities/product-image.entity';
import { ProductInfoSection } from './entities/product-info-section.entity';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { ProductDoc } from './entities/product-doc.entity';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { ViewImageDto } from 'src/common/dtos/view-image.dto';
import {
  ProductRatingAttribute,
  ProductReview,
  ProductReviewRating,
  ProductServiceLocation,
  ProductSchedule,
  ProductCustomPrice,
} from '../entities';
import { ViewServiceLocationDto } from '../admin/dtos/service-location/view-service-location.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { CreateAssetRatingDto } from 'src/common/dtos/create-asset-rating.dto';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import { ProductScheduleDto } from './dtos/product-schedule.dto';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { ViewAssetRatingDto } from 'src/common/dtos/view-asset-rating.dto';
import { ViewAssetReviewDto } from 'src/common/dtos/view-asset-review.dto';
import {
  CommissionDto,
  PriceOptionDto,
} from '../../common/dtos/price-option.dto';
import { ProductPriceOption } from './entities/product-price-option.entity';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { ProductReferral } from './entities/product-referral.entity';
import { ProductRatingStats } from './entities/product-rating-stats.entity';
import { AssetAverageRatingDto } from 'src/common/dtos/asset-average-rating.dto';
import { CustomPriceDto } from 'src/common/dtos/custom-price.dto';
import { map } from 'lodash';
import { AssetRefundPolicyDto } from 'src/common/dtos/asset-refund-policy.dto';
import { ProductRefundPolicy } from './entities/product-refund-policy.entity';
import { AssetRefundDto } from 'src/common/dtos/asset-refund.dto';

@Injectable()
export class ProductMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        CreateProductDto,
        Product,
        forMember(
          (dest) => dest.slug,
          mapFrom((src) =>
            src?.name ? slugify(src.name, { lower: true }) : undefined,
          ),
        ),
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
        forMember(
          (dest) => dest.images,
          mapWith(ProductImage, CreateImageDto, (src) => src.images),
        ),
        forMember(
          (dest) => dest.dateRange,
          mapFrom((src) =>
            src.startDate && src.endDate
              ? new Range<Date>(src.startDate, src.endDate)
              : undefined,
          ),
        ),
      );

      createMap(mapper, CreateImageDto, ProductImage);
      createMap(
        mapper,
        ProductImage,
        CreateImageDto,
        forMember((dest) => dest.actionType, ignore()),
      );
      createMap(mapper, ProductImage, ViewImageDto);

      createMap(mapper, AssetInfoSectionDto, ProductInfoSection);
      createMap(mapper, ProductInfoSection, AssetInfoSectionDto);

      createMap(
        mapper,
        Product,
        ViewProductDetailsDto,
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
        forMember(
          (dest) => dest.infoSections,
          mapWith(
            AssetInfoSectionDto,
            ProductInfoSection,
            (src) => src.productInfoSections,
          ),
        ),
        forMember(
          (dest) => dest.images,
          mapWith(CreateImageDto, ProductImage, (src) => src.images), //TODO: change to viewImage
        ),
        forMember(
          (dest) => dest.documents,
          mapWith(AssetDocDto, ProductDoc, (src) => src.documents),
        ),
        forMember(
          (dest) => dest.startDate,
          mapFrom((src) => src.dateRange?.begin),
        ),
        forMember(
          (dest) => dest.companyId,
          mapFrom((src) => src.companyId),
        ),
        forMember(
          (dest) => dest.companyName,
          mapFrom((src) => src.company?.displayName),
        ),
        forMember(
          (dest) => dest.companyLogo,
          mapFrom((src) => src.company?.logo?.publicUrl),
        ),
        forMember(
          (dest) => dest.companySlug,
          mapFrom((src) => src.company?.slug),
        ),

        forMember(
          (dest) => dest.categoryId,
          mapFrom((src) => src.categoryId),
        ),
        forMember(
          (dest) => dest.categoryName,
          mapFrom((src) => src.category?.name),
        ),
        forMember(
          (dest) => dest.categorySlug,
          mapFrom((src) => src.category?.slug),
        ),
        forMember(
          (dest) => dest.endDate,
          mapFrom((src) => src.dateRange?.end),
        ),
        forMember(
          (dest) => dest.locationList,
          mapFrom((src) => src.locationList),
        ),
        forMember(
          (dest) => dest.serviceLocations,
          mapWith(
            ViewServiceLocationDto,
            ProductServiceLocation,
            (src) => src.productServiceLocations,
          ),
        ),
        forMember(
          (dest) => dest.isWishlisted,
          mapFrom((src) => src.wishlist?.length > 0),
        ),
        forMember(
          (dest) => dest.requestStatus,
          mapFrom((src) => {
            const referral = src.productReferrals?.[0]?.requestStatus;
            if (!referral) return null;
            return referral;
          }),
        ),
        forMember(
          (dest) => dest.basePrice,
          mapFrom(
            (src) =>
              src.priceOptions?.find((opt) => opt.isDefault)?.price ??
              src.basePrice,
          ),
        ),
        forMember(
          (dest) => dest.priceOptions,
          condition((src) => src.priceOptions?.length > 0),
        ),
      );

      createMap(
        mapper,
        Product,
        CreateProductDto,
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
        forMember(
          (dest) => dest.images,
          mapWith(CreateImageDto, ProductImage, (src) => src.images),
        ),
        forMember(
          (dest) => dest.startDate,
          mapFrom((src) => src.dateRange?.begin),
        ),
        forMember(
          (dest) => dest.companyId,
          mapFrom((src) => src.companyId),
        ),

        forMember(
          (dest) => dest.categoryId,
          mapFrom((src) => src.categoryId),
        ),
        forMember(
          (dest) => dest.endDate,
          mapFrom((src) => src.dateRange?.end),
        ),
      );

      // createMap(mapper, UploadFile, ProductDoc);
      // createMap(mapper, ProductDoc, UploadFile);

      createMap(
        mapper,
        Product,
        ViewAssetListingDto,
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
        forMember(
          (dest) => dest.primaryImagePublicUrl,
          mapFrom((src) => {
            const primaryImage = src.images.find((img) => img.isPrimary);
            return primaryImage ? primaryImage.publicUrl : null;
          }),
        ),
        forMember(
          (dest) => dest.companyId,
          mapFrom((src) => src.companyId),
        ),
        forMember(
          (dest) => dest.companyName,
          mapFrom((src) => src.company?.displayName),
        ),
        forMember(
          (dest) => dest.companyLogo,
          mapFrom((src) => src.company?.logo?.publicUrl),
        ),
        forMember(
          (dest) => dest.companySlug,
          mapFrom((src) => src.company?.slug),
        ),

        forMember(
          (dest) => dest.categoryId,
          mapFrom((src) => src.categoryId),
        ),
        forMember(
          (dest) => dest.categoryName,
          mapFrom((src) => src.category?.name),
        ),
        forMember(
          (dest) => dest.categorySlug,
          mapFrom((src) => src.category?.slug),
        ),
        forMember(
          (dest) => dest.bookingPrice,
          mapFrom((src) => src.basePrice),
        ),
        forMember(
          (dest) => dest.isWishlisted,
          mapFrom((src) => src.wishlist?.length > 0),
        ),
        forMember(
          (dest) => dest.bookingPrice,
          mapFrom(
            (src) =>
              src.priceOptions?.find((opt) => opt.isDefault)?.price ??
              src.basePrice,
          ),
        ),
      );

      createMap(mapper, AssetDocDto, ProductDoc);
      createMap(mapper, ProductDoc, AssetDocDto);

      createMap(
        mapper,
        ProductServiceLocation,
        ViewServiceLocationDto,
        forMember(
          (dest) => dest.name,
          mapFrom((src) => src.serviceLocation?.name),
        ),
        forMember(
          (dest) => dest.slug,
          mapFrom((src) => src.serviceLocation?.slug),
        ),
        forMember(
          (dest) => dest.address,
          mapFrom((src) => src.serviceLocation?.address),
        ),
        forMember(
          (dest) => dest.lat,
          mapFrom((src) => src.serviceLocation?.lat),
        ),
        forMember(
          (dest) => dest.long,
          mapFrom((src) => src.serviceLocation?.long),
        ),
        forMember(
          (dest) => dest.id,
          mapFrom((src) => src.serviceLocation?.id),
        ),
      );

      createMap(
        mapper,
        CreateAssetAttributeDto,
        ProductRatingAttribute,
        forMember(
          (dest) => dest.name,
          mapFrom((src) =>
            src?.label ? slugify(src.label, { lower: true }) : undefined,
          ),
        ),
      );

      createMap(
        mapper,
        ProductRatingAttribute,
        AssetAverageRatingDto,
        forMember(
          (dest) => dest.count,
          mapFrom((src) => src.attributeStats[0]?.count ?? 0),
        ),
        forMember(
          (dest) => dest.sum,
          mapFrom((src) => src.attributeStats[0]?.sum ?? 0),
        ),
        forMember(
          (dest) => dest.avgValue,
          mapFrom((src) => {
            if (
              src.attributeStats.length === 0 ||
              src.attributeStats[0].count === 0
            )
              return 0;
            return src.attributeStats[0].sum / src.attributeStats[0].count;
          }),
        ),
      );

      createMap(
        mapper,
        CreateAssetReviewDto,
        ProductReview,
        forMember(
          (dest) => dest.productRatings,
          mapWith(
            ProductReviewRating,
            CreateAssetRatingDto,
            (src) => src.ratings,
          ),
        ),
      );

      createMap(mapper, ProductReviewRating, CreateAssetRatingDto);
      createMap(mapper, CreateAssetRatingDto, ProductReviewRating);

      createMap(mapper, ProductRatingAttribute, ViewAssetAttributeDto);
      createMap(mapper, ViewAssetAttributeDto, ProductRatingAttribute);

      createMap(
        mapper,
        ProductReview,
        ViewAssetReviewDto,
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) =>
            `${src.user.firstName} ${src.user.lastName ?? ''}`.trim(),
          ),
        ),
        forMember(
          (dest) => dest.profilePic,
          mapFrom((src) => src.user.profilePic.publicUrl),
        ),
        forMember(
          (dest) => dest.ratings,
          mapFrom((src) =>
            src.productRatings.map((item) => {
              const assetRating = new ViewAssetRatingDto();
              assetRating.value = item.value;
              assetRating.label = item.ratingAttribute.label;
              return assetRating;
            }),
          ),
        ),
      );

      createMap(
        mapper,
        ProductReview,
        ViewAssetReviewDetailsDto,
        forMember(
          (dest) => dest.ratings,
          mapFrom((src) =>
            src.productRatings.map((item) => {
              const assetRating = new ViewAssetRatingDto();
              assetRating.value = item.value;
              assetRating.label = item.ratingAttribute.label;
              return assetRating;
            }),
          ),
        ),
      );

      createMap(mapper, AssetReferralDto, ProductReferral);

      createMap(mapper, AssetRefundPolicyDto, ProductRefundPolicy);
      createMap(mapper, ProductRefundPolicy, AssetRefundPolicyDto);
      createMap(
        mapper,
        Product,
        AssetRefundDto,
        forMember(
          (dest) => dest.refundPolicies,
          mapWith(
            AssetRefundPolicyDto,
            ProductRefundPolicy,
            (src) => src.refundPolicies,
          ),
        ),
      );

      createMap(
        mapper,
        ProductScheduleDto,
        ProductSchedule,
        forMember(
          (dest) => dest.priceOptions,
          mapWith(
            ProductCustomPrice,
            CustomPriceDto,
            (src) => src.priceOptions,
          ),
        ),
      );
      createMap(
        mapper,
        ProductSchedule,
        ProductScheduleDto,
        forMember(
          (dest) => dest.priceOptions,
          mapWith(
            CustomPriceDto,
            ProductCustomPrice,
            (src) => src.priceOptions,
          ),
        ),
      );

      createMap(mapper, PriceOptionDto, ProductPriceOption);
      createMap(mapper, ProductPriceOption, PriceOptionDto);

      createMap(mapper, CustomPriceDto, ProductCustomPrice);
      createMap(
        mapper,
        ProductCustomPrice,
        CustomPriceDto,
        forMember(
          (dest) => dest.name,
          mapFrom((src) => src.priceOption?.name),
        ),
      );

      createMap(
        mapper,
        Product,
        CommissionDto,
        forMember(
          (dest) => dest.minPrice,
          mapFrom((src) => src.minimumPrice),
        ),
        forMember(
          (dest) => dest.maxPrice,
          mapFrom((src) => src.maximumPrice),
        ),
      );

      createMap(
        mapper,
        CommissionDto,
        Product,
        forMember(
          (dest) => dest.minimumPrice,
          mapFrom((src) => src.minPrice),
        ),
        forMember(
          (dest) => dest.maximumPrice,
          mapFrom((src) => src.maxPrice),
        ),
      );
    };
  }
}
