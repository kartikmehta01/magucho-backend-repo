import { ViewProductDetailsDto } from '../dtos/view-product-details.dto';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { CreateProductDto } from '../dtos/create-product.dto';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { Location } from 'src/common/dtos/location.dto';
import { ProductRatingAttribute } from '../entities/product-rating-attribute.entity';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import {
  ProductScheduleDto,
  ProductScheduleDto_,
} from '../dtos/product-schedule.dto';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import {
  CommissionDto,
  PriceOptionDto,
} from '../../../common/dtos/price-option.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Role } from 'src/common/types/role';
import { AssetSharingDetailsDto } from 'src/common/dtos/asset-sharing-details.dto';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { AssetRefundRemarksDto } from 'src/common/dtos/asset-refund-remarks.dto';
import { AssetRefundPolicyDto } from 'src/common/dtos/asset-refund-policy.dto';

export interface ProductServiceInterface {
  findProductBySlug(
    slug: string,
    user: AuthPayload,
  ): Promise<ViewProductDetailsDto>;

  findProducts(
    filter: AssetFilterDto,
    userId?: string,
  ): Promise<PaginatedResponse<ViewAssetListingDto>>;

  addProduct(
    data: CreateProductDto,
    user: AuthPayload,
  ): Promise<ViewProductDetailsDto>;

  removeProduct(productId: string, user: AuthPayload): Promise<DeleteResponse>;

  updateProduct(
    id: string,
    data: CreateProductDto,
    user: AuthPayload,
  ): Promise<CreateProductDto>;

  updateProductLocationsList(
    productId: string,
    data: Location[],
    user: AuthPayload,
  ): Promise<Location[]>;

  upsertProductDocs(
    productId: string,
    data: AssetDocDto[],
    user: AuthPayload,
  ): Promise<AssetDocDto[]>;

  upsertProductInfoSections(
    productId: string,
    data: AssetInfoSectionDto[],
    user: AuthPayload,
  ): Promise<AssetInfoSectionDto[]>;

  // getProductSchedule(
  //   productId: string,
  // ): Promise<PaginatedResponse<ProductScheduleDto>>;

  // updateProductSchedule(
  //   productId: string,
  //   data: ProductScheduleDto[],
  //   createdByUserId: string,
  // ): Promise<ProductScheduleDto[]>;

  updateProductPricing(
    productId: string,
    data: PriceOptionDto[],
    createdByUserId: string,
  ): Promise<PriceOptionDto[]>;

  addProductToWishlist(slug: string, createdByUserId: string);
  removeProductFromWishlist(slug: string, createdByUserId: string);

  getProductRatingAttributes(): Promise<
    PaginatedResponse<ViewAssetAttributeDto>
  >;

  addProductRatingAttribute(
    productAttributeDto: CreateAssetAttributeDto,
    createdByUserId: string,
  ): Promise<CreateAssetAttributeDto>;

  removeProductRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getProductRatings(productId: string): Promise<PaginatedResponse<any>>;

  getProductReviews(
    filter: PaginationFilterDto,
    productId: string,
  ): Promise<PaginatedResponse<ViewAssetReviewDetailsDto>>;

  addProductReview(
    productReviewDto: CreateAssetReviewDto,
    createdByUserId: string,
    productId: string,
  ): Promise<CreateAssetReviewDto>;

  removeProductReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getProductReviewDetails(
    productId: string,
    userId: string,
  ): Promise<ViewAssetReviewDetailsDto>;

  createPriceOption(
    productId: string,
    option: PriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto>;

  updatePriceOption(
    optionId: string,
    option: PriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto>;

  getPriceOptions(productId: string): Promise<PriceOptionDto[]>;

  removePriceOption(id: string, user: AuthPayload): Promise<DeleteResponse>;

  getSchedule(idOrSlug: string): Promise<ProductScheduleDto_>;

  setSchedule(
    id: string,
    schedule: ProductScheduleDto_,
    updatedById: string,
  ): Promise<ProductScheduleDto_>;

  updateProductStatus(
    idOrSlug: string,
    status: ListingStatus,
    user: AuthPayload,
  ): Promise<string>;

  getSharingDetails(slug: string): Promise<AssetSharingDetailsDto>;

  updateSharingDetails(
    slug: string,
    updateSharingDetailsDto: AssetSharingDetailsDto,
    user: AuthPayload,
  ): Promise<AssetSharingDetailsDto>;

  addProductReferralRequest(
    assetReferralDto: AssetReferralDto,
    createdByUser: AuthPayload,
    productId: string,
  ): Promise<AssetReferralDto>;

  updateRefundRemarks(
    slug: string,
    data: AssetRefundRemarksDto,
    user: AuthPayload,
  ): Promise<AssetRefundRemarksDto>;

  getRefundPolicy(slug: string): Promise<AssetRefundRemarksDto>;

  addRefundPolicy(
    id: string,
    data: AssetRefundPolicyDto,
    user: AuthPayload,
  ): Promise<AssetRefundPolicyDto>;

  updateRefundPolicy(
    id: string,
    data: AssetRefundPolicyDto,
    user: AuthPayload,
  ): Promise<AssetRefundPolicyDto>;

  removeRefundPolicy(id: string, user: AuthPayload): Promise<DeleteResponse>;

  setDateSchedule(
    id: string,
    scheduleDto: ProductScheduleDto,
    user: AuthPayload,
  ): Promise<ProductScheduleDto>;

  getDateSchedule(id: string): Promise<ProductScheduleDto>;
  updateDateSchedule(
    id: string,
    scheduleDto: ProductScheduleDto,
    user: AuthPayload,
  ): Promise<ProductScheduleDto>;

  setCommission(
    id: string,
    commission: CommissionDto,
    userId: string,
  ): Promise<CommissionDto>;
  getCommission(id: string, companyId?: string): Promise<CommissionDto>;
}
