import { ViewTrainingDetailsDto } from '../dtos/view-training-details.dto';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { CreateTrainingDto } from '../dtos/create-training.dto';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { Location } from 'src/common/dtos/location.dto';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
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
import { TrainingRefundPolicy } from '../entities/training-refund-policy.entity';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Training } from '../entities/training.entity';
import { CreateReviewCommentDto } from 'src/common/dtos/create-review-comment.dto';
import { CreateSlotOptionDto } from 'src/common/dtos/create-slot-option.dto';
import { CreatePriceOptionDto } from 'src/common/dtos/create-price-option.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

export interface TrainingServiceInterface {
  findTrainingBySlug(
    slug: string,
    user: AuthPayload,
  ): Promise<ViewTrainingDetailsDto>;

  findTrainings(
    filter: AssetFilterDto,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewAssetListingDto>>;

  filterTrainings(
    filter: BaseFilterDto<Training>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewAssetListingDto>>;

  addTraining(
    data: CreateTrainingDto,
    user: AuthPayload,
  ): Promise<ViewTrainingDetailsDto>;

  removeTraining(
    trainingId: string,
    user: AuthPayload,
  ): Promise<DeleteResponse>;

  updateTraining(
    id: string,
    data: CreateTrainingDto,
    user: AuthPayload,
  ): Promise<CreateTrainingDto>;

  updateTrainingLocationsList(
    trainingId: string,
    data: Location[],
    user: AuthPayload,
  ): Promise<Location[]>;

  upsertTrainingDocs(
    trainingId: string,
    data: AssetDocDto[],
    user: AuthPayload,
  ): Promise<AssetDocDto[]>;

  upsertTrainingInfoSections(
    trainingId: string,
    data: AssetInfoSectionDto[],
    user: AuthPayload,
  ): Promise<AssetInfoSectionDto[]>;

  addTrainingToWishlist(slug: string, createdByUserId: string);
  removeTrainingFromWishlist(slug: string, createdByUserId: string);

  getTrainingRatingAttributes(): Promise<
    PaginatedResponse<ViewAssetAttributeDto>
  >;

  addTrainingRatingAttribute(
    trainingAttributeDto: CreateAssetAttributeDto,
    createdByUserId: string,
  ): Promise<CreateAssetAttributeDto>;

  removeTrainingRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getTrainingRatings(trainingId: string): Promise<PaginatedResponse<any>>;

  getTrainingReviews(
    filter: PaginationFilterDto,
    trainingId: string,
  ): Promise<PaginatedResponse<ViewAssetReviewDetailsDto>>;

  addTrainingReview(
    trainingReviewDto: CreateAssetReviewDto,
    createdByUserId: string,
    bookingNumber: string,
  ): Promise<CreateAssetReviewDto>;

  removeTrainingReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getTrainingReviewDetails(
    user: AuthPayload,
    id: string,
    isBookingId: boolean,
  ): Promise<ViewAssetReviewDetailsDto>;

  addReviewComment(
    reviewId: string,
    commentDto: CreateReviewCommentDto,
    user: AuthPayload,
  ): Promise<CreateReviewCommentDto>;

  updateTrainingStatus(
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

  addTrainingReferralRequest(
    assetReferralDto: AssetReferralDto,
    createdByUser: AuthPayload,
    trainingId: string,
  ): Promise<AssetReferralDto>;

  getRefundPolicy(slug: string): Promise<AssetRefundRemarksDto>;

  getAllPoliciesOfTraining(id: string): Promise<TrainingRefundPolicy[]>;

  updateRefundPolicy(
    id: string,
    data: AssetRefundPolicyDto_,
    user: AuthPayload,
  ): Promise<AssetRefundPolicyDto_>;

  createPriceOption(
    trainingId: string,
    option: CreatePriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto>;

  updatePriceOption(
    optionId: string,
    option: PriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto>;

  getPriceOptions(trainingId: string): Promise<PriceOptionDto[]>;

  removePriceOption(id: string, user: AuthPayload): Promise<DeleteResponse>;

  setCommission(
    id: string,
    commission: CommissionDto,
    userId: string,
  ): Promise<CommissionDto>;

  updatePrice(id: string, price: number, user: AuthPayload): Promise<number>;

  getCommission(id: string, companyId?: string): Promise<CommissionDto>;

  createSlotOption(
    trainingId: string,
    option: CreateSlotOptionDto,
    user: AuthPayload,
  ): Promise<SlotOptionDto>;

  updateSlotOption(
    optionId: string,
    option: SlotOptionDto,
    user: AuthPayload,
  ): Promise<SlotOptionDto>;

  getSlotOptions(trainingId: string): Promise<SlotOptionDto[]>;

  removeSlotOption(id: string, user: AuthPayload): Promise<DeleteResponse>;

  setScheduleType(
    trainingId: string,
    data: AssetScheduleTypeDto,
    user: AuthPayload,
  ): Promise<string>;

  createSchedule(trainingId: string, data: AssetScheduleDto, user: AuthPayload);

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
  expirePastTrainings(data: SecretAuthDto);
}
