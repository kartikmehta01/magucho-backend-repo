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
import { CreateExperienceDto } from './dtos/create-experience.dto';
import { Experience } from './entities/experience.entity';
import { ViewExperienceDetailsDto } from './dtos/view-experience-details.dto';
import { ExperienceImage } from './entities/experience-image.entity';
import { ExperienceInfoSection } from './entities/experience-info-section.entity';
import { ExperienceDoc } from './entities/experience-doc.entity';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { ViewImageDto } from 'src/common/dtos/view-image.dto';
import { ExperienceLocation } from './entities/experience-location.entity';
import { Location } from 'src/common/dtos/location.dto';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import {
  ExperiencePriceOption,
  ExperienceRatingAttribute,
  ExperienceReview,
  ExperienceReviewRating,
  ExperienceSchedule,
  ExperienceSlotOption,
  ExperienceStatusHistory,
  ExperienceWaitlist,
} from '../entities';
import { CreateAssetRatingDto } from 'src/common/dtos/create-asset-rating.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { ViewAssetRatingDto } from 'src/common/dtos/view-asset-rating.dto';
import { ViewAssetReviewDto } from 'src/common/dtos/view-asset-review.dto';
import {
  CommissionDto,
  PriceOptionDto,
} from 'src/common/dtos/price-option.dto';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { ExperienceReferral } from './entities/experience-referral.entity';
import { AssetAverageRatingDto } from 'src/common/dtos/asset-average-rating.dto';
import { SlotOptionDto } from 'src/common/dtos/slot-option.dto';
import {
  AssetScheduleDto,
  AssetScheduleDto_,
} from 'src/common/dtos/asset-schedule.dto';
import { ExperienceCustomSlot } from './entities/experience-custom-slot.entity';
import { ScheduledSlotDto } from 'src/common/dtos/scheduled-slot.dto';
import { ExperienceCustomPrice } from './entities/experience-custom-price.entity';
import { CustomPriceDto } from 'src/common/dtos/custom-price.dto';
import { AssetRefundPolicyDto } from 'src/common/dtos/asset-refund-policy.dto';
import { ExperienceRefundPolicy } from './entities/experience-refund-policy.entity';
import { AssetRefundDto } from 'src/common/dtos/asset-refund.dto';
import {
  getDaysDifference,
  getToday,
} from 'src/common/helpers/date-time.helper';
import { AssetStatusHistoryDto } from 'src/common/dtos/asset-status-history.dto';
import { ViewWaitlistDto } from '../waitlist/dtos/view-waitlist.dto';
import { TaxSlabType } from 'src/common/types/tax-slab.type';

@Injectable()
export class ExperienceMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        CreateExperienceDto,
        Experience,
        forMember(
          (dest) => dest.slug,
          mapFrom((src) =>
            src?.name
              ? slugify(src.name.replace(/[^A-Z0-9]+/gi, ' '), { lower: true })
              : undefined,
          ),
        ),
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
        forMember(
          (dest) => dest.images,
          mapWith(ExperienceImage, CreateImageDto, (src) => src.images),
        ),
        forMember(
          (dest) => dest.dateRange,
          mapFrom((src) =>
            src.startDate //&& src.endDate
              ? new Range<Date>(src.startDate, src.endDate ?? null)
              : null,
          ),
        ),
        forMember(
          (dest) => dest.primaryLocation,
          mapWith(ExperienceLocation, Location, (src) => src.primaryLocation),
        ),
      );

      createMap(mapper, CreateImageDto, ExperienceImage);
      createMap(
        mapper,
        ExperienceImage,
        CreateImageDto,
        forMember((dest) => dest.actionType, ignore()),
      );
      createMap(mapper, ExperienceImage, ViewImageDto);

      createMap(mapper, AssetInfoSectionDto, ExperienceInfoSection);
      createMap(mapper, ExperienceInfoSection, AssetInfoSectionDto);

      createMap(
        mapper,
        Experience,
        ViewExperienceDetailsDto,
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
        forMember(
          (dest) => dest.infoSections,
          mapWith(
            AssetInfoSectionDto,
            ExperienceInfoSection,
            (src) => src.infoSections,
          ),
        ),
        forMember(
          (dest) => dest.images,
          mapWith(CreateImageDto, ExperienceImage, (src) => src.images), //TODO: change to viewImage
        ),
        forMember(
          (dest) => dest.documents,
          mapWith(AssetDocDto, ExperienceDoc, (src) => src.documents),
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
          (dest) => dest.primaryLocation,
          mapWith(Location, ExperienceLocation, (src) => src.primaryLocation),
        ),
        forMember(
          (dest) => dest.locationList,
          mapFrom((src) => src.locationList),
        ),
        forMember(
          (dest) => dest.isWishlisted,
          mapFrom((src) => src.wishlist?.length > 0),
        ),
        forMember(
          (dest) => dest.requestStatus,
          mapFrom((src) => {
            const referral = src.experienceReferrals?.[0]?.requestStatus;
            if (!referral) return null;
            return referral;
          }),
        ),
        forMember(
          (dest) => dest.bookingPrice,
          mapFrom(
            (src) =>
              src.priceOptions?.find((opt) => opt.isDefault)?.price ??
              src.bookingPrice,
          ),
        ),
        forMember(
          (dest) => dest.priceOptions,
          condition((src) => src.priceOptions?.length > 0),
        ),
      );

      createMap(
        mapper,
        Experience,
        CreateExperienceDto,
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
        forMember(
          (dest) => dest.images,
          mapWith(CreateImageDto, ExperienceImage, (src) => src.images),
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
        forMember(
          (dest) => dest.primaryLocation,
          mapWith(ExperienceLocation, Location, (src) => src.primaryLocation),
        ),
      );

      // createMap(mapper, UploadFile, ExperienceDoc);
      // createMap(mapper, ExperienceDoc, UploadFile);

      createMap(mapper, ExperienceStatusHistory, AssetStatusHistoryDto);
      createMap(
        mapper,
        Experience,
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
          (dest) => dest.startDate,
          mapFrom((src) => src.dateRange?.begin),
        ),
        forMember(
          (dest) => dest.endDate,
          mapFrom((src) => src.dateRange?.end),
        ),
        forMember(
          (dest) => dest.primaryLocation,
          mapWith(ExperienceLocation, Location, (src) => src.primaryLocation),
        ),
        forMember(
          (dest) => dest.isWishlisted,
          mapFrom((src) => src.wishlist?.length > 0),
        ),
        // TODO: Removed this for listing price sorting
        // forMember(
        //   (dest) => dest.bookingPrice,
        //   mapFrom(
        //     (src) =>
        //       src.priceOptions?.find((opt) => opt.isDefault)?.price ??
        //       src.bookingPrice,
        //   ),
        // ),
        forMember(
          (dest) => dest.statusHistory,
          mapWith(
            AssetStatusHistoryDto,
            ExperienceStatusHistory,
            (src) => src.statusHistory,
          ),
        ),
      );

      createMap(mapper, Location, ExperienceLocation);
      createMap(mapper, ExperienceLocation, Location);

      createMap(mapper, AssetDocDto, ExperienceDoc);
      createMap(mapper, ExperienceDoc, AssetDocDto);

      createMap(
        mapper,
        CreateAssetAttributeDto,
        ExperienceRatingAttribute,
        forMember(
          (dest) => dest.name,
          mapFrom((src) =>
            src?.label ? slugify(src.label, { lower: true }) : undefined,
          ),
        ),
      );

      createMap(
        mapper,
        ExperienceRatingAttribute,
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
        ExperienceReview,
        forMember(
          (dest) => dest.experienceRatings,
          mapWith(
            ExperienceReviewRating,
            CreateAssetRatingDto,
            (src) => src.ratings,
          ),
        ),
      );

      createMap(mapper, ExperienceReviewRating, CreateAssetRatingDto);
      createMap(mapper, CreateAssetRatingDto, ExperienceReviewRating);

      createMap(mapper, ExperienceRatingAttribute, ViewAssetAttributeDto);
      createMap(mapper, ViewAssetAttributeDto, ExperienceRatingAttribute);

      createMap(
        mapper,
        ExperienceReview,
        ViewAssetReviewDto,
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) =>
            `${src.user?.firstName} ${src.user?.lastName ?? ''}`.trim(),
          ),
        ),
        forMember(
          (dest) => dest.profilePic,
          mapFrom((src) => src.user?.profilePic.publicUrl),
        ),
        forMember(
          (dest) => dest.ratings,
          mapFrom((src) =>
            src.experienceRatings.map((item) => {
              const assetRating = new ViewAssetRatingDto();
              assetRating.value = item.value;
              assetRating.label = item.ratingAttribute.label;
              return assetRating;
            }),
          ),
        ),
        forMember(
          (dest) => dest.childReviews,
          mapWith(
            ViewAssetReviewDetailsDto,
            ExperienceReview,
            (src) => src.childReviews,
          ),
        ),
      );

      createMap(
        mapper,
        ExperienceReview,
        ViewAssetReviewDetailsDto,
        forMember(
          (dest) => dest.ratings,
          mapFrom((src) =>
            src.experienceRatings?.map((item) => {
              const assetRating = new ViewAssetRatingDto();
              assetRating.value = item.value;
              assetRating.label = item.ratingAttribute.label;
              return assetRating;
            }),
          ),
        ),
      );

      createMap(mapper, AssetReferralDto, ExperienceReferral);

      createMap(mapper, AssetRefundPolicyDto, ExperienceRefundPolicy);
      createMap(mapper, ExperienceRefundPolicy, AssetRefundPolicyDto);
      createMap(
        mapper,
        Experience,
        AssetRefundDto,
        forMember(
          (dest) => dest.nonRefundable,
          mapFrom((src) => !src.isRefundable),
        ),
        forMember(
          (dest) => dest.refundPolicies,
          mapWith(
            AssetRefundPolicyDto,
            ExperienceRefundPolicy,
            (src) => src.refundPolicies,
          ),
        ),
      );

      createMap(mapper, PriceOptionDto, ExperiencePriceOption);
      createMap(mapper, ExperiencePriceOption, PriceOptionDto);

      createMap(
        mapper,
        Experience,
        CommissionDto,
        forMember(
          (dest) => dest.basePrice,
          mapFrom((src) => src.bookingPrice),
        ),
        forMember(
          (dest) => dest.minPrice,
          mapFrom((src) => src.minimumPrice),
        ),
        forMember(
          (dest) => dest.maxPrice,
          mapFrom((src) => src.maximumPrice),
        ),
        forMember(
          (dest) => dest.tax,
          mapFrom((src) => {
            return {
              value: src.taxSlab.id,
              label: `${TaxSlabType[src.taxSlab.slab]} - ${(
                src.taxSlab.value * 100
              ).toFixed(2)} %`,
            };
          }),
        ),
      );

      createMap(mapper, SlotOptionDto, ExperienceSlotOption);
      createMap(
        mapper,
        ExperienceSlotOption,
        SlotOptionDto,
        forMember(
          (dest) => dest.startTime,
          mapFrom((src) => (src.isAllDay ? null : src.startTime)),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) => (src.isAllDay ? null : src.endTime)),
        ),
      );

      createMap(
        mapper,
        ExperienceSchedule,
        AssetScheduleDto,
        forMember(
          (dest) => dest.isHistorical,
          mapFrom((src) => new Date(src.startDate) < getToday()),
        ),
        forMember(
          (dest) => dest.scheduledSlots,
          mapWith(
            ScheduledSlotDto,
            ExperienceCustomSlot,
            (src) => src.slotOptions,
          ),
        ),
        forMember(
          (dest) => dest.duration,
          mapFrom(
            (src) =>
              getDaysDifference(
                new Date(src.endDate),
                new Date(src.startDate),
              ) + 1,
          ),
        ),
      );
      createMap(mapper, AssetScheduleDto, ExperienceSchedule);

      createMap(
        mapper,
        ExperienceSlotOption,
        ExperienceCustomSlot,
        forMember((dest) => dest.id, ignore()),
        forMember(
          (dest) => dest.slotOptionId,
          mapFrom((src) => src.id),
        ),
      );

      createMap(
        mapper,
        ScheduledSlotDto,
        ExperienceCustomSlot,
        forMember(
          (dest) => dest.priceOptions,
          mapWith(
            ExperienceCustomPrice,
            CustomPriceDto,
            (src) => src.priceOptions,
          ),
        ),
      );

      createMap(
        mapper,
        ExperienceCustomSlot,
        ScheduledSlotDto,
        forMember(
          (dest) => dest.priceOptions,
          mapWith(
            CustomPriceDto,
            ExperienceCustomPrice,
            (src) => src.priceOptions,
          ),
        ),
        forMember(
          (dest) => dest.startTime,
          mapFrom((src) => (src.isAllDay ? null : src.startTime)),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) => (src.isAllDay ? null : src.endTime)),
        ),
        forMember(
          (dest) => dest.isWaitlisted,
          mapFrom((src) => src.waitlist?.length > 0),
        ),
      );

      createMap(mapper, CustomPriceDto, ExperienceCustomPrice);
      createMap(
        mapper,
        ExperienceCustomPrice,
        CustomPriceDto,
        forMember(
          (dest) => dest.name,
          mapFrom((src) => src.priceOption?.name ?? src.name),
        ),
        forMember(
          (dest) => dest.description,
          mapFrom((src) => src.priceOption?.description ?? src.description),
        ),
        forMember(
          (dest) => dest.isDefault,
          mapFrom((src) => src.priceOption?.isDefault ?? false),
        ),
      );

      createMap(
        mapper,
        Experience,
        AssetScheduleDto_,
        forMember(
          (dest) => dest.schedule,
          mapWith(AssetScheduleDto, ExperienceSchedule, (src) => src.schedule),
        ),
        forMember(
          (dest) => dest.startDate,
          //TODO: fix this mapFrom((src) => src.dateRange?.begin),
          mapFrom((src) => src.dateRange?.begin),
        ),
        forMember(
          (dest) => dest.endDate,
          //TODO: fix thismapFrom((src) => src.dateRange?.end),
          mapFrom((src) => src.dateRange?.end),
        ),
      );

      createMap(
        mapper,
        CommissionDto,
        Experience,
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
