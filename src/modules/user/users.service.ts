import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { UserServiceInterface } from './interfaces/user.service.interface';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { UserInfoDto } from './dto/user-info.dto';
import { ClassProperty } from 'src/common/types/common.type';
import { UserRoleCompany } from './entities/user-role-company.entity';
import { Role } from './entities/role.entity';
import {
  DeepPartial,
  FindOptionsWhere,
  Equal,
  In,
  IsNull,
  Not,
  Repository,
  FindManyOptions,
} from 'typeorm';
import { password } from 'src/common/utility';
import { Role as RoleType } from 'src/common/types/role';
import { RoleRepository } from 'src/repositories/role.repository';
import { UserRoleCompanyRepository } from 'src/repositories/user-role-company.repository';
import { UserRepository } from 'src/repositories/user.repository';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { MESSAGE, PAGINATION } from 'src/common/constants';
import { AuthPayload, AuthType } from 'src/authentication/dto/auth-data';
import {
  Company,
  UserAddress,
  UserDetails,
  UserReview,
  UserReviewRating,
  UserWishlistView,
} from '../entities';
import { UserWishlistViewRepository } from 'src/repositories/user-wishlist-view.repository';
import { UserWishlistDto } from './dto/user-wishlist.dto';
import { AssetTypeFilterDto } from '../../common/dtos/asset-type-filter.dto';
import { AssetType } from 'src/common/types/asset.type';
import { ViewUserListItemDto } from './dto/view-user-list-item.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { UpdateAssetStatusDto } from '../../common/dtos/update-asset-status.dto';
import { UserReviewRepository } from 'src/repositories/user-review.repository';
import { UserRatingAttributeRepository } from 'src/repositories/user-rating-attribute.repository';
import { UserRatingAttribute } from './entities/user-rating-attribute.entity';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { CreateAssetRatingDto } from 'src/common/dtos/create-asset-rating.dto';
import { ViewAssetReviewDto } from 'src/common/dtos/view-asset-review.dto';
import { UserProfileDto } from './dto/user-profile.dto';
import {
  getfilterUserCondition,
  removeSpecialCharacters,
} from 'src/common/helpers/string.helper';
import { UserDetailsRepository } from 'src/repositories/user-details.repository';
import { UpdateUserDto } from './dto/update-user.dto';
import { EntityPartial } from 'src/common/entities/entity.partial';
import { UserDetailedInfoDto } from './dto/user-detailed-info';
import { AddressDto } from 'src/common/dtos/address.dto';
import { UserAddressRepository } from 'src/repositories/user-address.repository';
import { containsKeys } from 'src/common/utility';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import {
  BookingRepository,
  ExperienceRepository,
  TrainingRepository,
  VendorRequestRepository,
} from 'src/repositories';
import { UserAddressDto } from './dto/user-address.dto';
import { VendorRequestStatus } from 'src/common/types/vendor-request-status';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { AssetAverageRatingDto } from 'src/common/dtos/asset-average-rating.dto';
import { UserVerificationRepository } from 'src/repositories/user-verification.repository';
import { KycType, VerificationStatus } from 'src/common/types/kyc.type';

@Injectable()
export class UserService implements UserServiceInterface {
  constructor(
    @Inject('UserRepositoryInterface')
    public readonly userRepository: UserRepository,
    public readonly userDetailsRepository: UserDetailsRepository,
    private readonly roleRepository: RoleRepository,
    private readonly userRoleCompanyRepository: UserRoleCompanyRepository,
    private readonly userWishlistViewRepository: UserWishlistViewRepository,
    private readonly userReviewRepository: UserReviewRepository,
    private readonly userRatingAttributeRepository: UserRatingAttributeRepository,
    private readonly userAddressRepository: UserAddressRepository,
    private readonly userVerificationRepository: UserVerificationRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly trainingRepository: TrainingRepository,
    private readonly experienceRepository: ExperienceRepository,
    @Inject('VendorRequestRepositoryInterface')
    public readonly vendorRequestRepository: VendorRequestRepository,
    @InjectMapper() private readonly userMapper: Mapper,
  ) {}

  public async findUserByEmailWithRole(email: string): Promise<User> {
    return this.userRepository
      .advanceFilterBuilder({
        where: {
          email,
        },
        relations: {
          userRoleCompanies: [
            'id',
            'roleId',
            'companyId',
          ] as ClassProperty<UserRoleCompany>,
          'userRoleCompanies.role': ['name'] as ClassProperty<Role>,
          'userRoleCompanies.company': [
            'id',
            'name',
            'isApproved',
            'isActive',
          ] as ClassProperty<Company>,
        },
      })
      .getOne();
  }

  public async findVendorEmailByCompanyId(companyId: string): Promise<string> {
    const userRoleCompany =
      await this.userRoleCompanyRepository.findOneOrThrowError({
        where: { companyId: companyId, role: { name: RoleType.VENDOR } },
        select: {
          id: true,
          user: {
            email: true,
          },
          role: {
            name: true,
          },
        },
        relations: {
          user: true,
          role: true,
        },
      });

    return userRoleCompany.user.email;
  }

  public async findUserByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findByCondition({ email });
    if (!user) {
      throw new BadRequestException(`User not found`);
    }
    return user;
  }

  public async findUser(id: string): Promise<User> {
    const user = await this.userRepository.findOneOrThrowError({
      where: { id },
      select: {
        countryCode: true,
        contactNumber: true,
        isAddressVerified: true,
        isIdentityVerified: true,
      },
    });
    if (!user) {
      throw new BadRequestException(`User not found`);
    }
    return user;
  }

  public async getUserInfo<UserDetailedInfoDto>(
    id: string,
  ): Promise<UserDetailedInfoDto> {
    const user = await this.userRepository.findOneOrThrowError({
      where: { id: Equal(id) },
      relations: { userDetails: true },
    });
    if (!user) {
      throw new BadRequestException(`User not found`);
    }
    const result = await this.userMapper.mapAsync(
      user,
      User,
      UserDetailedInfoDto,
    );
    return result as UserDetailedInfoDto;
  }

  async checkIfEmailExist(
    email: string,
    skipId?: string,
  ): Promise<UserInfoDto> {
    const queryBuilder = this.userRepository.advanceFilterBuilder({
      where: {
        email,
      },
    });
    if (skipId) {
      queryBuilder.where({
        id: Not(skipId),
      });
    }
    return queryBuilder.getOne();
  }

  async create(data: CreateUserDto): Promise<UserInfoDto> {
    const existingUser = await this.checkIfEmailExist(data.email);
    if (existingUser && !existingUser.isEmailVerified) {
      return this.userMapper.mapAsync(existingUser, User, UserInfoDto);
    }
    if (existingUser && !data.isExistingUser) {
      throw new BadRequestException(`Email already exists!`);
    }
    if (data.password && !data.isExistingUser) {
      data.password = password(data.password);
    }
    const user = await this.userMapper.map(data, CreateUserDto, User);
    const user_ = await this.userRepository.save(user);

    if (!data.userType) {
      data.userType = RoleType.CUSTOMER;
    }
    const role_ = await this.roleRepository.findWithUpsert(data.userType);
    await this.userRoleCompanyRepository.save({
      roleId: role_.id,
      userId: user_.id,
      companyId: data.companyId ?? null,
    });

    return this.userMapper.mapAsync(user_, User, UserInfoDto);
  }

  async update(
    criteria: FindOptionsWhere<User>,
    record: UpdateUserDto,
    userId: string,
  ) {
    const existingUser = await this.userRepository.findOneOrThrowError({
      where: criteria,
      relations: { userDetails: true },
    });
    if (!existingUser?.isEmailVerified) {
      throw new UnauthorizedException(MESSAGE.EMAIL_NOT_VERIFIED);
    }

    // Prevent Updation of verified fields
    if (
      (existingUser.isIdentityVerified || existingUser.isAddressVerified) &&
      containsKeys(record, ['firstName', 'lastName'])
    ) {
      throw new BadRequestException('You cannot update firstName and lastName');
    }

    if (
      existingUser.isPhoneVerified &&
      !record.isPhoneVerified &&
      record.contactNumber !== undefined
    ) {
      // Check if new contact number is verified for this user
      const isVerified = await this.userVerificationRepository.findOne({
        where: {
          userId: existingUser.id,
          verificationType: KycType.PHONE,
          idNumber: '91' + record.contactNumber,
          verificationStatus: VerificationStatus.APPROVED,
        },
      });

      record.isPhoneVerified = !!isVerified;
    }

    const createdById = userId ?? existingUser.id;
    const data: EntityPartial<User> = {
      id: existingUser.id,
      ...(await this.userMapper.map(record, UpdateUserDto, User)),
      createdById,
    };

    if (data.userDetails && !existingUser.userDetails) {
      data.userDetails = await this.userDetailsRepository.createWithAudit(
        { ...data.userDetails, createdById },
        createdById,
      );
    } else if (data.userDetails) {
      data.userDetails.id = existingUser.userDetails.id;
      data.userDetails.updatedById = createdById;
    }

    let userAddresses: UserAddress[] = [];
    if (record.addresses?.length > 0) {
      record.addresses.forEach((address) => {
        const userAddress = this.userMapper.map(
          address,
          AddressDto,
          UserAddress,
        );
        userAddress.userId = existingUser.id;
        userAddresses.push(userAddress);
      });
    }

    const user = await this.userRepository.saveWithAudit(data, createdById);
    await this.userAddressRepository.saveMultipleWithAudit(
      userAddresses,
      createdById,
    );

    return {
      ...user,
      firstName: user.firstName ?? existingUser.firstName,
      lastName: user.lastName ?? existingUser.lastName,
    } as User;
  }

  async updatePassword(email: string, data: UpdatePasswordDto) {
    const user = await this.userRepository.findByCondition({ email });
    if (!user || password(data.oldPassword) !== user.password) {
      throw new BadRequestException(MESSAGE.INVALID_PASSWORD);
    } else {
      return this.userRepository.update(user.id, {
        password: password(data.newPassword),
      });
    }
  }
  async setPassword(email: string, newPassword: string) {
    const user = await this.userRepository.findOne({
      where: { email },
      select: {
        id: true,
        authType: true,
        vendorRequest: { id: true, status: true },
      },
      relations: { vendorRequest: true },
    });
    if (!user || user.authType === AuthType.Password) {
      throw new BadRequestException();
    } else {
      //if onetime password and request status in invited then update request status to invite accepted
      if (
        user.authType === AuthType.OneTimePassword &&
        user.vendorRequest?.status === VendorRequestStatus.INVITED
      ) {
        await this.vendorRequestRepository.update(user.vendorRequest.id, {
          status: VendorRequestStatus.INVITE_ACCEPTED,
        });
      }
      return this.userRepository.update(user.id, {
        password: password(newPassword),
        authType: AuthType.Password,
      });
    }
  }
  async verifyUser(id: string) {
    return this.userRepository.update(id, {
      isEmailVerified: true,
    });
  }

  async getAddresses(id: string): Promise<UserAddressDto[]> {
    const addresses = await this.userAddressRepository.findAll({
      where: { userId: id },
    });
    return this.userMapper.mapArrayAsync(
      addresses,
      UserAddress,
      UserAddressDto,
    );
  }

  async getAddress(addressId: string): Promise<UserAddressDto> {
    const address = await this.userAddressRepository.findOneOrThrowError({
      where: { id: addressId },
    });
    return this.userMapper.mapAsync(address, UserAddress, UserAddressDto);
    ``;
  }

  async createAddress(data: UserAddressDto, user: AuthPayload) {
    const userAddress = await this.userMapper.mapAsync(
      data,
      UserAddressDto,
      UserAddress,
    );
    userAddress.userId = user.id;

    const address = await this.userAddressRepository.saveWithAudit(
      userAddress,
      user.id,
    );
    return data;
  }

  async updateAddress(
    addressId: string,
    data: UserAddressDto,
    user: AuthPayload,
  ) {
    const existingAddress =
      await this.userAddressRepository.findOneByIdOrThrowError(addressId);

    if (existingAddress.userId !== user.id || existingAddress.isVerified) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const userAddress = await this.userMapper.mapAsync(
      data,
      UserAddressDto,
      UserAddress,
    );
    userAddress.updatedById = user.id;

    const address = await this.userAddressRepository.update(
      addressId,
      userAddress,
    );
    return data;
  }

  async removeAddress(id: string, user: AuthPayload): Promise<DeleteResponse> {
    const address = await this.userAddressRepository.findOneByIdOrThrowError(
      id,
    );

    if (address.userId !== user.id || address.isVerified) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const deletedAddress = await this.userAddressRepository.softRemoveWithAudit(
      address,
      user.id,
    );

    return { deletedId: deletedAddress.id };
  }

  async getWishlist(id: string, filter: AssetTypeFilterDto) {
    const page = filter.page ?? PAGINATION.PAGE;
    const pageSize = filter.pageSize ?? PAGINATION.LIMIT;

    const filterObject: FindManyOptions<UserWishlistView> = {
      skip: (page - 1) * pageSize,
      take: pageSize,
      where: {
        userId: id,
        assetType: filter.assetType ?? Not(In([AssetType.PRODUCT])),
      },
    };

    if (filter.assetId) {
      filterObject.where['assetId'] = filter.assetId;
    }

    const [userWishlist, totalCount] =
      await this.userWishlistViewRepository.repo.findAndCount(filterObject);
    // return userWishlist;

    const mappedUserWishlist = await this.userMapper.mapArrayAsync(
      userWishlist,
      UserWishlistView,
      UserWishlistDto,
    );

    return {
      totalCount,
      page: page,
      limit: pageSize,
      rows: mappedUserWishlist,
    };
  }

  async getProfile(idOrUsername: string): Promise<UserProfileDto> {
    const userProfile = await this.userRepository.findOneOrThrowError({
      where: getfilterUserCondition(idOrUsername),
      relationLoadStrategy: 'query',
      relations: {
        userRoleCompanies: {
          role: true,
          company: {
            products: true,
            trainings: true,
            experiences: true,
          },
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        countryCode: true,
        contactNumber: true,
        email: true,
        trustCirclesCompleted: true,
        avgRating: true,
        profilePic: {
          publicUrl: true,
        },
        userRoleCompanies: {
          id: true,
          userId: true,
          companyId: true,
          role: {
            id: true,
            name: true,
          },
          company: {
            // id required to bring other relations. name or any other field  will also work.
            // but something must be brought
            id: true,
            products: {
              id: true,
              status: true,
            },
            trainings: {
              id: true,
              status: true,
            },
            experiences: {
              id: true,
              status: true,
            },
          },
        },
      },
    });

    // Get Count of Trainings Completed By User
    const trainingsCompleted = await this.bookingRepository.repo.count({
      where: {
        userId: userProfile.id,
        assetType: AssetType.TRAINING,
        status: BookingStatusType.COMPLETED,
      },
    });

    const mappedUserProfile = await this.userMapper.mapAsync(
      userProfile,
      User,
      UserProfileDto,
    );
    mappedUserProfile.trainingsCompleted = trainingsCompleted;

    return mappedUserProfile;
  }

  async getUsers(
    filter: BaseFilterDto<User>,
  ): Promise<PaginatedResponse<ViewUserListItemDto>> {
    filter.searchColumns = ['email', 'firstName', 'lastName'];
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];

    let fullName = filter.where['fullName'];
    delete filter.where['fullName'];

    let phoneNumber = filter.where['phoneNumber'];
    delete filter.where['phoneNumber'];

    const builder = this.userRepository.advanceFilterBuilder(filter);

    builder
      .leftJoin('al.userRoleCompanies', 'userRoleCompany')
      .leftJoin('userRoleCompany.role', 'role')
      .andWhere('role.name!=:roleName', { roleName: RoleType.ADMIN });

    if (fullName) {
      builder.andWhere(
        `CONCAT_WS(' ', al.firstName, al.lastName) ILIKE :fullname`,
        { fullname: `%${fullName.replace('$like', '')}%` },
      );
    }
    if (phoneNumber) {
      builder.andWhere(
        `CONCAT_WS('', al.countryCode, al.contactNumber) ILIKE :phoneNumber`,
        {
          phoneNumber: `%${removeSpecialCharacters(
            phoneNumber.replace('$like', ''),
          )}%`,
        },
      );
    }

    const totalCount = await builder.getCount();
    const users = await builder.getMany();

    const mappedUsers = await this.userMapper.mapArrayAsync(
      users,
      User,
      ViewUserListItemDto,
    );

    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: mappedUsers,
    };
  }

  async updateUserStatus(
    userId: string,
    record: UpdateAssetStatusDto,
    updatedByUserId: string,
  ): Promise<UpdateAssetStatusDto> {
    const updatedUser = await this.userRepository.update(userId, {
      ...record,
      updatedById: updatedByUserId,
    });

    return record;
  }

  async getUserRatingAttributes() {
    const ratingAttributes = await this.userRatingAttributeRepository.findAll();
    // return ratingAttributes;

    const mappedRatingAttributes = await this.userMapper.mapArrayAsync(
      ratingAttributes,
      UserRatingAttribute,
      ViewAssetAttributeDto,
    );

    const totalCount = mappedRatingAttributes.length;
    return {
      totalCount,
      rows: mappedRatingAttributes,
    };
  }

  async addUserRatingAttribute(
    userAttributeDto: CreateAssetAttributeDto,
    userId: string,
  ) {
    const mappedUserAttribute = this.userMapper.map(
      userAttributeDto,
      CreateAssetAttributeDto,
      UserRatingAttribute,
    );
    mappedUserAttribute.createdById = userId;

    const createdAttribute = await this.userRatingAttributeRepository.repo
      .createQueryBuilder()
      .insert()
      .into(UserRatingAttribute)
      .values(mappedUserAttribute)
      .orUpdate(['deleted_at', 'created_by_id'], ['name'], {
        skipUpdateIfNoValuesChanged: true,
        upsertType: 'on-duplicate-key-update',
      })
      .returning(['id'])
      .execute();
    userAttributeDto.id = createdAttribute.identifiers[0].id;

    return userAttributeDto;
  }

  async removeUserRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const attribute =
      await this.userRatingAttributeRepository.findOneOrThrowError({
        where: {
          id: attributeId,
        },
        relations: {
          attributeRatings: true,
          attributeStats: true,
        },
      });

    if (!attribute) {
      throw new BadRequestException('Attribute not found');
    } else if (attribute.attributeRatings.length > 0) {
      throw new BadRequestException(
        'Cannot delete attribute with ratings associated',
      );
    }

    const deletedAttribute =
      await this.userRatingAttributeRepository.softRemoveWithAudit(
        attribute,
        removedByUserId,
      );

    // Decrement Sum and Count in User entity corresponding to each attributeStat(UserRatingStats)
    const promises = [];
    for (const attributeStat of attribute.attributeStats) {
      promises.push(
        this.userRepository.decrement(
          { id: attributeStat.userId },
          'ratingsSum',
          attributeStat.sum,
        ),
        this.userRepository.decrement(
          { id: attributeStat.userId },
          'ratingsCount',
          attributeStat.count,
        ),
      );
    }

    await Promise.all(promises);

    return { deletedId: deletedAttribute.id };
  }

  async getUserRatings(userId: string) {
    const ratings = await this.userRatingAttributeRepository.repo
      .createQueryBuilder('ratingAttribute')
      // .where('attributeStats.userId=:userId', { userId })
      .leftJoinAndSelect(
        'ratingAttribute.attributeStats',
        'attributeStats',
        'attributeStats.userId=:userId',
        { userId },
      )
      .getMany();

    const mappedRatings = await this.userMapper.mapArrayAsync(
      ratings,
      UserRatingAttribute,
      AssetAverageRatingDto,
    );

    const totalCount = mappedRatings.length;
    return {
      totalCount,
      rows: mappedRatings,
    };
  }

  async getUserReviews(
    filter: PaginationFilterDto,
    userId: string,
  ): Promise<PaginatedResponse<ViewAssetReviewDetailsDto>> {
    const page = filter.page ?? PAGINATION.PAGE;
    const pageSize = filter.pageSize ?? PAGINATION.LIMIT;

    const [reviews, totalCount] =
      await this.userReviewRepository.repo.findAndCount({
        where: {
          userId: userId,
        },
        relations: {
          vendor: true,
          userRatings: {
            ratingAttribute: true,
          },
        },
        select: {
          vendor: {
            firstName: true,
            lastName: true,
            profilePic: {
              publicUrl: true,
            },
          },
        },
        order: { createdAt: 'DESC' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      });
    // return reviews;

    const mappedReviews = await this.userMapper.mapArrayAsync(
      reviews,
      UserReview,
      ViewAssetReviewDto,
    );

    return {
      totalCount,
      page: page,
      limit: pageSize,
      rows: mappedReviews,
    };
  }

  async addUserReview(
    reviewData: CreateAssetReviewDto,
    vendor: AuthPayload,
    bookingNumber: string,
  ) {
    // reviewData.vendorId = vendorId;
    // reviewData.userId = userId;

    const booking = await this.bookingRepository.findOneOrThrowError({
      where: { bookingNumber: bookingNumber },
      select: {
        id: true,
        userId: true,
        assetId: true,
        assetType: true,
      },
    });
    let companyId;
    switch (booking.assetType) {
      case AssetType.TRAINING:
        const training = await this.trainingRepository.findOneOrThrowError({
          where: { id: booking.assetId },
          select: { companyId: true },
        });
        companyId = training.companyId;
        break;
      case AssetType.EXPERIENCE:
        const experience = await this.experienceRepository.findOneOrThrowError({
          where: { id: booking.assetId },
          select: { companyId: true },
        });
        companyId = experience.companyId;
        break;
    }

    if (companyId !== vendor.active_companyId) {
      throw new BadRequestException(
        'The Asset Bought by this User doesn"t belong to your Company',
      );
    }

    const userReview = this.userMapper.map(
      reviewData,
      CreateAssetReviewDto,
      UserReview,
    );

    // try/catch???
    if (reviewData.ratings && reviewData.ratings.length > 0) {
      const userRatings = reviewData.ratings.map((rating) => {
        const userRating = this.userMapper.map(
          rating,
          CreateAssetRatingDto,
          UserReviewRating,
        );
        return userRating;
      });

      userReview.userRatings = userRatings;
    } else {
      // throw error for required ratings - this should be validated by Joi already
      // before it gets here.
    }

    userReview.vendorId = vendor.id;
    userReview.userId = booking.userId;
    userReview.bookingId = booking.id;

    const createdUserReview = await this.userReviewRepository.saveWithAudit(
      userReview,
      vendor.id,
    );

    // return createdUserReview;

    return reviewData;
  }

  async removeUserReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const review = await this.userReviewRepository.findOneOrThrowError({
      where: {
        id: reviewId,
      },
      relations: {
        userRatings: true,
      },
    });

    const deletedReview = await this.userReviewRepository.softRemoveWithAudit(
      review,
      removedByUserId,
    );

    return { deletedId: deletedReview.id };
  }

  async getUserReviewDetails(
    vendorId: string,
    id: string,
    isBookingId: boolean,
  ): Promise<ViewAssetReviewDetailsDto> {
    const filterCondition: FindOptionsWhere<UserReview> = isBookingId
      ? { bookingId: id }
      : { userId: id };

    const review = await this.userReviewRepository.findOneOrThrowError({
      where: {
        ...filterCondition,
        vendorId: vendorId,
      },
      relations: {
        userRatings: {
          ratingAttribute: true,
        },
      },
    });
    // return review;

    const mappedReview = await this.userMapper.mapAsync(
      review,
      UserReview,
      ViewAssetReviewDetailsDto,
    );

    return mappedReview;
  }
}
