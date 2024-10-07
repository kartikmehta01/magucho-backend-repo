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
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserInfoDto } from './dto/user-info.dto';
import {
  UserAddress,
  UserDetails,
  UserReview,
  UserReviewRating,
  UserWishlistView,
} from '../entities';
import { UserWishlistDto } from './dto/user-wishlist.dto';
import { ViewUserListItemDto } from './dto/view-user-list-item.dto';
import { UserRatingAttribute } from './entities/user-rating-attribute.entity';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import slugify from 'slugify';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { ViewAssetRatingDto } from 'src/common/dtos/view-asset-rating.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { CreateAssetRatingDto } from 'src/common/dtos/create-asset-rating.dto';
import { ViewAssetReviewDto } from 'src/common/dtos/view-asset-review.dto';
import { UserProfileDto } from './dto/user-profile.dto';
import { Role } from 'src/common/types/role';
import { UserDetailsDto } from './dto/user-details.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserDetailedInfoDto } from './dto/user-detailed-info';
import { AddressDto } from 'src/common/dtos/address.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import { UserAddressDto } from './dto/user-address.dto';
import { AssetAverageRatingDto } from 'src/common/dtos/asset-average-rating.dto';

@Injectable()
export class UserMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        User,
        UserDetailedInfoDto,
        forMember(
          (dest) => dest.fullname,
          mapFrom((src) => [src.firstName, src.lastName].join(' ')),
        ),
        forMember(
          (dest) => dest.userDetails,
          mapWith(UserDetailsDto, UserDetails, (src) => src.userDetails),
        ),
        forMember(
          (dest) => dest.isKycVerified,
          mapFrom((src) => src.isIdentityVerified && src.isAddressVerified),
        ),
      );

      createMap(
        mapper,
        User,
        UserInfoDto,
        forMember(
          (dest) => dest.fullname,
          mapFrom((src) => [src.firstName, src.lastName].join(' ')),
        ),
        // forMember((dest) => dest.userDetails, ignore()),
      );

      createMap(
        mapper,
        CreateUserDto,
        User,
        //forMember((dest) => dest.id, ignore()),
        forMember(
          (dest) => dest.userName,
          mapFrom(
            (src) =>
              `${slugify(src.email.split('@')[0], {
                lower: true,
              })}-${Date.now()}`,
          ),
        ),
      );

      createMap(mapper, UserAddress, AddressDto);
      createMap(mapper, AddressDto, UserAddress);

      createMap(mapper, UserAddress, UserAddressDto);
      createMap(mapper, UserAddressDto, UserAddress);

      createMap(
        mapper,
        UserWishlistView,
        UserWishlistDto,
        forMember(
          (dest) => dest.startDate,
          mapFrom((src) => src.dateRange.begin),
        ),
        forMember(
          (dest) => dest.endDate,
          mapFrom((src) => src.dateRange.end),
        ),
        forMember(
          (dest) => dest.companyLogo,
          mapFrom((src) => src.companyLogo),
        ),
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
      );

      createMap(
        mapper,
        User,
        ViewUserListItemDto,
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) => `${src.firstName} ${src.lastName ?? ''}`.trim()),
        ),
        forMember(
          (dest) => dest.phoneNumber,
          mapFrom(
            (src) => `${src.countryCode ?? ''}-${src.contactNumber ?? ''}`,
          ),
        ),
        forMember(
          (dest) => dest.profilePic,
          mapFrom((src) => src.profilePic.publicUrl),
        ),
        forMember(
          (dest) => dest.isActive,
          mapFrom((src) => src.isActive),
        ),
      );

      createMap(
        mapper,
        User,
        UserProfileDto,
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) => `${src.firstName} ${src.lastName ?? ''}`.trim()),
        ),
        forMember(
          (dest) => dest.phoneNumber,
          mapFrom(
            (src) => `${src.countryCode ?? ''}-${src.contactNumber ?? ''}`,
          ),
        ),
        forMember(
          (dest) => dest.profilePic,
          mapFrom((src) => src.profilePic.publicUrl),
        ),
        forMember(
          (dest) => dest.companyId,
          mapFrom((src) => {
            const userRoleItem = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            );
            if (!userRoleItem) return null;
            return userRoleItem.companyId;
          }),
        ),
        // forMember(
        //   (dest) => dest.trainingsCompleted,
        //   mapFrom((src) => ),
        // ),
        forMember(
          (dest) => dest.isProductVendor,
          mapFrom((src) => {
            const userRoleItem = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            );
            if (!userRoleItem) return false;
            if (
              userRoleItem.company.products.some(
                (pr) => pr.status === ListingStatus.PUBLISHED,
              )
            )
              return true;
            return false;
          }),
        ),
        forMember(
          (dest) => dest.isTrainer,
          mapFrom((src) => {
            const userRoleItem = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            );
            if (!userRoleItem) return false;
            if (
              userRoleItem.company.trainings.some(
                (tr) => tr.status === ListingStatus.PUBLISHED,
              )
            )
              return true;
            return false;
          }),
        ),
        forMember(
          (dest) => dest.isExperienceVendor,
          mapFrom((src) => {
            const userRoleItem = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            );
            if (!userRoleItem) return false;
            if (
              userRoleItem.company.experiences.some(
                (exp) => exp.status === ListingStatus.PUBLISHED,
              )
            )
              return true;
            return false;
          }),
        ),
        forMember(
          (dest) => dest.endorsementCount,
          mapFrom((src) => 10),
        ),
        forMember(
          (dest) => dest.trustCirclesCompleted,
          mapFrom((src) => src.trustCirclesCompleted),
        ),
      );

      createMap(mapper, UserRatingAttribute, ViewAssetAttributeDto);
      createMap(mapper, ViewAssetAttributeDto, UserRatingAttribute);

      createMap(
        mapper,
        CreateAssetAttributeDto,
        UserRatingAttribute,
        forMember(
          (dest) => dest.name,
          mapFrom((src) =>
            src?.label ? slugify(src.label, { lower: true }) : undefined,
          ),
        ),
      );

      createMap(
        mapper,
        UserRatingAttribute,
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
        UserReview,
        ViewAssetReviewDto,
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) =>
            `${src.vendor.firstName} ${src.vendor.lastName ?? ''}`.trim(),
          ),
        ),
        forMember(
          (dest) => dest.profilePic,
          mapFrom((src) => src.vendor.profilePic.publicUrl),
        ),
        forMember(
          (dest) => dest.ratings,
          mapFrom((src) =>
            src.userRatings.map((item) => {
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
        UserReview,
        ViewAssetReviewDetailsDto,
        forMember(
          (dest) => dest.ratings,
          mapFrom((src) =>
            src.userRatings.map((item) => {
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
        CreateAssetReviewDto,
        UserReview,
        forMember(
          (dest) => dest.userRatings,
          mapWith(UserReviewRating, CreateAssetRatingDto, (src) => src.ratings),
        ),
      );

      createMap(mapper, UserReviewRating, CreateAssetRatingDto);
      createMap(mapper, CreateAssetRatingDto, UserReviewRating);

      createMap(
        mapper,
        UpdateUserDto,
        User,
        forMember(
          (dest) => dest.userDetails,
          mapWith(UserDetails, UserDetailsDto, (src) => src.userDetails),
        ),
      );
      createMap(
        mapper,
        UserDetails,
        UserDetailsDto,
        forMember(
          (dest) => dest.interests,
          mapFrom((src) => src.interests),
        ),
      );
      createMap(
        mapper,
        UserDetailsDto,
        UserDetails,
        forMember(
          (dest) => dest.interests,
          mapFrom((src) => src.interests),
        ),
      );
    };
  }
}
