import { User } from '../entities/user.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserInfoDto } from '../dto/user-info.dto';
import { FindOptionsWhere, DeepPartial } from 'typeorm';
import { UpdatePasswordDto } from '../dto/update-password.dto';
import { UserWishlistDto } from '../dto/user-wishlist.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { ViewUserListItemDto } from '../dto/view-user-list-item.dto';
import { AssetTypeFilterDto } from '../../../common/dtos/asset-type-filter.dto';
import { UpdateAssetStatusDto } from '../../../common/dtos/update-asset-status.dto';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { UserProfileDto } from '../dto/user-profile.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { UserAddressDto } from '../dto/user-address.dto';

export interface UserServiceInterface {
  create(userDto: CreateUserDto): Promise<UserInfoDto>;
  findUserByEmailWithRole(email: string): Promise<User>;
  findUserByEmail(email: string): Promise<User>;
  update(
    criteria: string | FindOptionsWhere<User>,
    record: DeepPartial<User>,
    userId?: string,
  );
  verifyUser(id: string);
  updatePassword(
    criteria: string | FindOptionsWhere<User>,
    passwordDto: UpdatePasswordDto,
  );
  setPassword(email: string, password: string);
  getUserInfo<T extends UserInfoDto>(id: string): Promise<T>;

  getAddresses(id: string): Promise<UserAddressDto[]>;
  getAddress(addressId: string): Promise<UserAddressDto>;
  createAddress(data: UserAddressDto, user: AuthPayload);
  updateAddress(addressId: string, data: UserAddressDto, user: AuthPayload);
  removeAddress(addressId: string, user: AuthPayload): Promise<DeleteResponse>;

  getWishlist(
    id: string,
    filter: AssetTypeFilterDto,
  ): Promise<PaginatedResponse<UserWishlistDto>>;

  getProfile(id: string): Promise<UserProfileDto>;

  getUsers(
    filter: BaseFilterDto<User>,
  ): Promise<PaginatedResponse<ViewUserListItemDto>>;

  updateUserStatus(
    userId: string,
    updateUserStatusDto: UpdateAssetStatusDto,
    updatedByUserId: string,
  ): Promise<UpdateAssetStatusDto>;

  getUserRatingAttributes(): Promise<PaginatedResponse<ViewAssetAttributeDto>>;

  addUserRatingAttribute(
    userAttributeDto: CreateAssetAttributeDto,
    createdByUserId: string,
  ): Promise<CreateAssetAttributeDto>;

  removeUserRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getUserRatings(userId: string): Promise<PaginatedResponse<any>>;

  getUserReviews(
    filter: PaginationFilterDto,
    userId: string,
  ): Promise<PaginatedResponse<ViewAssetReviewDetailsDto>>;

  addUserReview(
    userReviewDto: CreateAssetReviewDto,
    createdByUser: AuthPayload,
    bookingNumber: string,
  ): Promise<CreateAssetReviewDto>;

  removeUserReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getUserReviewDetails(
    vendorId: string,
    id: string,
    isBookingId: boolean,
  ): Promise<ViewAssetReviewDetailsDto>;
}
