import { ViewExperienceDetailsDto } from '../dtos/view-experience-details.dto';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { CreateExperienceDto } from '../dtos/create-experience.dto';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { Location } from 'src/common/dtos/location.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import {
  CommissionDto,
  PriceOptionDto,
} from 'src/common/dtos/price-option.dto';
import { AssetSharingDetailsDto } from 'src/common/dtos/asset-sharing-details.dto';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { SlotOptionDto } from 'src/common/dtos/slot-option.dto';
import { AssetScheduleTypeDto } from 'src/common/dtos/asset-schedule-type.dto';
import {
  AssetScheduleDto,
  AssetScheduleDto_,
} from 'src/common/dtos/asset-schedule.dto';
import { ScheduledSlotDto } from 'src/common/dtos/scheduled-slot.dto';
import { AssetRefundRemarksDto } from 'src/common/dtos/asset-refund-remarks.dto';
import { AssetRefundPolicyDto_ } from 'src/common/dtos/asset-refund-policy.dto';
import { ExperienceRefundPolicy } from '../entities/experience-refund-policy.entity';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Experience } from '../entities/experience.entity';
import { CreateReviewCommentDto } from 'src/common/dtos/create-review-comment.dto';
import { CreateSlotOptionDto } from 'src/common/dtos/create-slot-option.dto';
import { CreatePriceOptionDto } from 'src/common/dtos/create-price-option.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

export interface ExperienceServiceInterface {
  findExperienceBySlug(
    slug: string,
    user: AuthPayload,
  ): Promise<ViewExperienceDetailsDto>;

  findExperiences(
    filter: AssetFilterDto,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewAssetListingDto>>;

  filterExperiences(
    filter: BaseFilterDto<Experience>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewAssetListingDto>>;

  addExperience(
    data: CreateExperienceDto,
    user: AuthPayload,
  ): Promise<ViewExperienceDetailsDto>;

  removeExperience(
    experienceId: string,
    user: AuthPayload,
  ): Promise<DeleteResponse>;

  updateExperience(
    id: string,
    data: CreateExperienceDto,
    user: AuthPayload,
  ): Promise<CreateExperienceDto>;

  updateExperienceLocationsList(
    experienceId: string,
    data: Location[],
    user: AuthPayload,
  ): Promise<Location[]>;

  upsertExperienceDocs(
    experienceId: string,
    data: AssetDocDto[],
    user: AuthPayload,
  ): Promise<AssetDocDto[]>;

  upsertExperienceInfoSections(
    experienceId: string,
    data: AssetInfoSectionDto[],
    user: AuthPayload,
  ): Promise<AssetInfoSectionDto[]>;

  addExperienceToWishlist(experienceId: string, createdByUserId: string);
  removeExperienceFromWishlist(experienceId: string, createdByUserId: string);

  getExperienceRatingAttributes(): Promise<
    PaginatedResponse<ViewAssetAttributeDto>
  >;

  addExperienceRatingAttribute(
    experienceAttributeDto: CreateAssetAttributeDto,
    createdByUserId: string,
  ): Promise<CreateAssetAttributeDto>;

  removeExperienceRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getExperienceRatings(experienceId: string): Promise<PaginatedResponse<any>>;

  getExperienceReviews(
    filter: PaginationFilterDto,
    experienceId: string,
  ): Promise<PaginatedResponse<ViewAssetReviewDetailsDto>>;

  addExperienceReview(
    experienceReviewDto: CreateAssetReviewDto,
    createdByUserId: string,
    bookingNumber: string,
  ): Promise<CreateAssetReviewDto>;

  removeExperienceReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getExperienceReviewDetails(
    user: AuthPayload,
    id: string,
    isBookingId: boolean,
  ): Promise<ViewAssetReviewDetailsDto>;

  addReviewComment(
    reviewId: string,
    commentDto: CreateReviewCommentDto,
    user: AuthPayload,
  ): Promise<CreateReviewCommentDto>;

  updateExperienceStatus(
    idOrSlug: string,
    user: AuthPayload,
    status: ListingStatus,
    remarks?: string,
  ): Promise<string>;

  getSharingDetails(slug: string): Promise<AssetSharingDetailsDto>;

  updateSharingDetails(
    slug: string,
    updateSharingDetailsDto: AssetSharingDetailsDto,
    user: AuthPayload,
  ): Promise<AssetSharingDetailsDto>;

  addExperienceReferralRequest(
    assetReferralDto: AssetReferralDto,
    createdByUser: AuthPayload,
    experienceId: string,
  ): Promise<AssetReferralDto>;

  updateRefundRemarks(
    slug: string,
    data: AssetRefundRemarksDto,
    user: AuthPayload,
  ): Promise<AssetRefundRemarksDto>;

  getRefundPolicy(id: string): Promise<AssetRefundRemarksDto>;

  getAllPoliciesOfExperience(id: string): Promise<ExperienceRefundPolicy[]>;

  updateRefundPolicy(
    id: string,
    data: AssetRefundPolicyDto_,
    user: AuthPayload,
  ): Promise<AssetRefundPolicyDto_>;

  createPriceOption(
    experienceId: string,
    option: CreatePriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto>;

  updatePriceOption(
    optionId: string,
    option: PriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto>;

  getPriceOptions(experienceId: string): Promise<PriceOptionDto[]>;

  removePriceOption(id: string, user: AuthPayload): Promise<DeleteResponse>;

  setCommission(
    id: string,
    commission: CommissionDto,
    userId: string,
  ): Promise<CommissionDto>;

  updatePrice(id: string, price: number, user: AuthPayload): Promise<number>;

  getCommission(id: string, companyId?: string): Promise<CommissionDto>;

  createSlotOption(
    experienceId: string,
    option: CreateSlotOptionDto,
    user: AuthPayload,
  ): Promise<SlotOptionDto>;

  updateSlotOption(
    optionId: string,
    option: SlotOptionDto,
    user: AuthPayload,
  ): Promise<SlotOptionDto>;

  getSlotOptions(experienceId: string): Promise<SlotOptionDto[]>;

  removeSlotOption(id: string, user: AuthPayload): Promise<DeleteResponse>;

  setScheduleType(
    experienceId: string,
    data: AssetScheduleTypeDto,
    user: AuthPayload,
  ): Promise<string>;

  createSchedule(
    experienceId: string,
    data: AssetScheduleDto,
    user: AuthPayload,
  );

  getSchedule(
    trainingId: string,
    user: AuthPayload,
  ): Promise<AssetScheduleDto_>;

  getScheduleById(
    scheduleId: string,
    user: AuthPayload,
  ): Promise<AssetScheduleDto>;
  updateSchedule(
    id: string,
    data: AssetScheduleDto,
    user: AuthPayload,
  ): Promise<AssetScheduleDto[] | string>;
  clearSchedule(experienceId: string, user: AuthPayload);
  removeSchedule(id: string, user: AuthPayload): Promise<DeleteResponse>;

  getScheduledSlotById(
    id: string,
    user: AuthPayload,
  ): Promise<ScheduledSlotDto>;
  updateScheduledSlot(
    id: string,
    data: ScheduledSlotDto,
    user: AuthPayload,
  ): Promise<ScheduledSlotDto>;

  expirePastExperiences(data: SecretAuthDto);
}
