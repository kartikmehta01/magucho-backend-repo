import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectMapper } from '@automapper/nestjs';
import { ClassProperty } from 'src/common/types/common.type';
import {
  And,
  Brackets,
  DeepPartial,
  FindOptionsWhere,
  In,
  LessThan,
  MoreThan,
  MoreThanOrEqual,
} from 'typeorm';
import {
  Category,
  Company,
  Experience,
  ExperienceInfoSection,
  ExperienceImage,
  ExperienceDoc,
  ExperienceRatingAttribute,
  ExperienceReview,
  ExperienceReviewRating,
  ExperiencePriceOption,
  ExperienceSchedule,
  BookingExperienceSchedule,
  ExperienceCustomPrice,
  SchedularProcess,
} from '../entities';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Mapper } from '@automapper/core';
import { ExperienceServiceInterface } from './interfaces/experience.service.interface';
import {
  ExperienceWishlistRepository,
  ExperienceImagesRepository,
  ExperienceInfoSectionsRepository,
  ExperienceDocsRepository,
  ExperienceRepository,
  ExperienceLocationsRepository,
  BookingRepository,
  ExperienceCustomPriceRepository,
} from 'src/repositories';
import { ViewExperienceDetailsDto } from './dtos/view-experience-details.dto';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { CreateExperienceDto } from './dtos/create-experience.dto';
import { Location } from 'src/common/dtos/location.dto';
import {
  DEFAULTS,
  MESSAGE,
  PAGINATION,
  SCHEMA_VALIDATIONS,
} from 'src/common/constants';
import { AssetActionType } from 'src/common/types/asset-action.type';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { AssetSortType } from 'src/common/types/asset-sort.type';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { ExperienceReviewRepository } from 'src/repositories/experience-review.repository';
import { ExperienceRatingAttributeRepository } from 'src/repositories/experience-rating-attribute.repository';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { CreateAssetRatingDto } from 'src/common/dtos/create-asset-rating.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import {
  getDatesBetween,
  getfilterCondition,
} from 'src/common/helpers/string.helper';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { ViewAssetReviewDto } from 'src/common/dtos/view-asset-review.dto';
import {
  ListingStatus,
  isStatusAllowedForRole,
  isStatusAllowedForUpdate,
} from 'src/common/types/listing-status';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { FRONTEND_URL } from 'src/config/app/application.config';
import {
  CommissionDto,
  PriceOptionDto,
} from 'src/common/dtos/price-option.dto';
import { ExperiencePriceOptionRepository } from 'src/repositories/experience-price-options.repository';
import { Role } from 'src/common/types/role';
import { PriceOption } from 'src/common/entities/price-option.entity';
import { AssetSharingDetailsDto } from 'src/common/dtos/asset-sharing-details.dto';
import { ExperienceReferral } from './entities/experience-referral.entity';
import { ReferralSourceType } from 'src/common/types/referral-source.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { ExperienceReferralRepository } from 'src/repositories/experience-referral.repository';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { AssetAverageRatingDto } from 'src/common/dtos/asset-average-rating.dto';
import { SlotOptionDto } from 'src/common/dtos/slot-option.dto';
import { ExperienceSlotOption } from './entities/experience-slot-option.entity';
import { ExperienceSlotOptionRepository } from 'src/repositories/experience-slot-options.repository';
import { AssetScheduleTypeDto } from 'src/common/dtos/asset-schedule-type.dto';
import {
  AssetScheduleDto,
  AssetScheduleDto_,
} from 'src/common/dtos/asset-schedule.dto';
import { ExperienceScheduleRepository } from 'src/repositories/experience-schedule.repository';
import { ExperienceCustomSlot } from './entities/experience-custom-slot.entity';
import { EmailHelper } from 'src/mails/email.helper';
import { ExperienceCustomSlotRepository } from 'src/repositories/experience-custom-slot.repository';
import { ScheduledSlotDto } from 'src/common/dtos/scheduled-slot.dto';
import { ScheduleStatus } from 'src/common/types/schedule-status';
import { UserService } from '../user/users.service';
import { checkRequired, isCompanyApproved } from 'src/common/utility';
import { AssetType } from 'src/common/types/asset.type';
import { AssetRefundRemarksDto } from 'src/common/dtos/asset-refund-remarks.dto';
import {
  AssetRefundPolicyDto,
  AssetRefundPolicyDto_,
} from 'src/common/dtos/asset-refund-policy.dto';
import { ExperienceRefundPolicy } from './entities/experience-refund-policy.entity';
import { ExperienceRefundPolicyRepository } from 'src/repositories/experience-refund-policy.repository';
import { ExperienceStatusHistoryRepository } from 'src/repositories/experience-status-history.repository';
import { AssetRefundDto } from 'src/common/dtos/asset-refund.dto';
import { ReviewType } from 'src/common/types/review.type';
import { CreateReviewCommentDto } from 'src/common/dtos/create-review-comment.dto';
import { BookingServiceInterface } from '../booking/interfaces/booking.service.interface';
import {
  getNow,
  getToday,
  getNextDay,
} from 'src/common/helpers/date-time.helper';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { Range } from 'pg-range';
import * as moment from 'moment';
import { CustomPriceDto } from 'src/common/dtos/custom-price.dto';
import { CreateSlotOptionDto } from 'src/common/dtos/create-slot-option.dto';
import { CreatePriceOptionDto } from 'src/common/dtos/create-price-option.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';
import { AppConfigService } from 'src/config/app/config.service';
import { SchedularServiceInterface } from '../schedular/interfaces/schedular.service.interface';
import {
  SchedularProcessStatus,
  SchedularProcessType,
} from 'src/common/types/schedular-process.type';
import { WaitlistServiceInterface } from '../waitlist/interfaces/waitlist.service.interface';

@Injectable()
export class ExperienceService implements ExperienceServiceInterface {
  //FIXME: Change the inject Reposotory types to Abstract or Interface(in which case methods from abstract have to be
  //pulled up to Interface as well.)
  constructor(
    //@Inject('ExperienceRepositoryInterface')
    private readonly appConfigService: AppConfigService,
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    @Inject('WaitlistServiceInterface')
    private readonly waitlistService: WaitlistServiceInterface,
    public readonly experienceRepository: ExperienceRepository,
    private readonly experienceImagesRepository: ExperienceImagesRepository,
    private readonly experienceInfoSectionsRepository: ExperienceInfoSectionsRepository,
    private readonly experienceDocumentsRepository: ExperienceDocsRepository,
    private readonly experienceLocationRepository: ExperienceLocationsRepository,
    private readonly experienceWishlistRepository: ExperienceWishlistRepository,
    private readonly experienceReviewRepository: ExperienceReviewRepository,
    private readonly experienceRatingAttributeRepository: ExperienceRatingAttributeRepository,
    private readonly experiencePriceOptionRepository: ExperiencePriceOptionRepository,
    private readonly experienceSlotOptionRepository: ExperienceSlotOptionRepository,
    private readonly experienceReferralRepository: ExperienceReferralRepository,
    private readonly experienceScheduleRepository: ExperienceScheduleRepository,
    private readonly experienceCustomSlotRepository: ExperienceCustomSlotRepository,
    private readonly experienceRefundPolicyRepository: ExperienceRefundPolicyRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly experienceStatusHistoryRepository: ExperienceStatusHistoryRepository,
    private readonly experienceCustomPriceRepository: ExperienceCustomPriceRepository,
    @Inject('BookingServiceInterface')
    private readonly bookingSerivice: BookingServiceInterface,

    @InjectMapper() private readonly experienceMapper: Mapper,
    @Inject('SchedularServiceInterface')
    private readonly schedulerService: SchedularServiceInterface,
  ) {}
  async updateExperience(
    idOrSlug: string,
    data: CreateExperienceDto,
    user: AuthPayload,
  ): Promise<CreateExperienceDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const experience = await this.experienceMapper.mapAsync(
      data,
      CreateExperienceDto,
      Experience,
    );
    // Check if the experience with same name already exists
    if (data.name) {
      const existingExperience = await this.experienceRepository.findOne({
        where: {
          slug: experience.slug,
        },
      });
      if (existingExperience) {
        throw new BadRequestException(
          'Experience with similar name already exists',
        );
      }
    }

    const existingExperience =
      await this.experienceRepository.findOneOrThrowError({
        where: getfilterCondition(idOrSlug),
        relations: {
          images: true,
        },
        select: {
          id: true,
          isApproved: true,
          status: true,
          images: { id: true },
        },
      });

    if (data.images) {
      const existingImageCount = existingExperience.images.length;
      const createList = data.images.filter(
        (item) => item.actionType === AssetActionType.CREATE,
      );
      const upsertList = data.images.filter(
        (item) =>
          item.actionType === AssetActionType.CREATE ||
          item.actionType === AssetActionType.UPDATE,
      );
      const deleteList = data.images.filter(
        (item) => item.actionType === AssetActionType.DELETE,
      );

      if (
        existingImageCount + createList.length - deleteList.length >
        SCHEMA_VALIDATIONS.ASSET_IMAGE.MAX_COUNT
      ) {
        throw new BadRequestException(
          `Cannot add more than ${SCHEMA_VALIDATIONS.ASSET_IMAGE.MAX_COUNT} images`,
        );
      }
      if (
        upsertList.length === 0 &&
        existingImageCount - deleteList.length <
          SCHEMA_VALIDATIONS.ASSET_IMAGE.MIN_COUNT
      ) {
        throw new BadRequestException(
          `At least ${SCHEMA_VALIDATIONS.ASSET_IMAGE.MIN_COUNT} images are required`,
        );
      }

      let experienceImagesToUpsert = await this.experienceMapper.mapArrayAsync(
        upsertList,
        CreateImageDto,
        ExperienceImage,
      );
      experienceImagesToUpsert = experienceImagesToUpsert.map((image) => ({
        ...image,
        experienceId: existingExperience.id,
      }));

      let experienceImagesToDelete = await this.experienceMapper.mapArrayAsync(
        deleteList,
        CreateImageDto,
        ExperienceImage,
      );
      //FIXME: to be done atomically

      const [deletedImages, updatedImages] = await Promise.all([
        this.experienceImagesRepository.softRemoveList(
          experienceImagesToDelete,
        ),
        this.experienceImagesRepository.saveMultipleWithAudit(
          experienceImagesToUpsert,
          user.id,
        ),
      ]);
    }

    const {
      companyId,
      images: experienceImages,
      primaryLocation,
      ...updates
    }: DeepPartial<Experience> = Object.keys(experience).reduce(
      (result, key) => {
        if (experience[key] || data[key]) {
          result[key] = experience[key];
        }
        return result;
      },
      {},
    );
    const nonEditableStatus = [
      ListingStatus.APPROVED,
      ListingStatus.REVIEW_REQUESTED,
      ListingStatus.PENDING,
      ListingStatus.UNLISTED,
    ];
    if (
      existingExperience.isApproved ||
      nonEditableStatus.includes(existingExperience.status)
    ) {
      updates.isApproved = false;
      updates.status = ListingStatus.DRAFT;
      await this.experienceStatusHistoryRepository.save({
        experienceId: existingExperience.id,
        status: ListingStatus.DRAFT,
        createdById: user.id,
        remarks: 'Experience updated',
      });
    }
    if (primaryLocation) {
      await this.experienceLocationRepository.update(
        { experienceId: existingExperience.id },
        primaryLocation,
      );
    }
    const resp = await this.experienceRepository.update(existingExperience.id, {
      ...updates,
      updatedById: user.id,
    });
    return this.experienceMapper.mapAsync(
      updates,
      Experience,
      CreateExperienceDto,
    );
  }

  //TODO:Revisit this - the location dto is different from experienceImages, docs, infosections
  //as it is saved in column. this has caused some inconsistency in how frontend needs to construct
  // the request dtos.
  async updateExperienceLocationsList(
    idOrSlug,
    data: Location[],
    user: AuthPayload,
  ): Promise<Location[]> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
      select: { id: true, isApproved: true, status: true },
    });
    const updates: DeepPartial<Experience> = {
      locationList: data,
      updatedById: user.id,
    };

    if (
      experience.isApproved ||
      experience.status === ListingStatus.REVIEW_REQUESTED ||
      experience.status === ListingStatus.PENDING ||
      experience.status === ListingStatus.UNLISTED
    ) {
      updates.status = ListingStatus.DRAFT;
      updates.isApproved = false;
      await this.experienceStatusHistoryRepository.save({
        experienceId: experience.id,
        status: ListingStatus.DRAFT,
        createdById: user.id,
      });
    }

    await this.experienceRepository.update(experience.id, updates);

    return data;
  }

  async upsertExperienceDocs(
    idOrSlug,
    data: AssetDocDto[],
    user: AuthPayload,
  ): Promise<AssetDocDto[]> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    if (!data || data.length === 0) {
      // Handle the case where data is null or empty as needed.
      return [];
    }

    const experience = await this.setAutoDraftOnUpdate(
      idOrSlug,
      user,
      'Documents Updated',
    );

    const createList = data.filter(
      (item) => item.actionType === AssetActionType.CREATE,
    );

    const upsertList = data.filter(
      (item) =>
        item.actionType === AssetActionType.CREATE ||
        item.actionType === AssetActionType.UPDATE,
    );

    const deleteList = data.filter(
      (item) => item.actionType === AssetActionType.DELETE,
    );

    const existingDocCount =
      await this.experienceDocumentsRepository.repo.count({
        where: { experienceId: experience.id },
      });
    if (
      createList.length > 0 &&
      existingDocCount + createList.length - deleteList.length >
        SCHEMA_VALIDATIONS.ASSET_DOC.MAX_COUNT
    ) {
      throw new BadRequestException(
        `Cannot add more than ${SCHEMA_VALIDATIONS.ASSET_DOC.MAX_COUNT} documents`,
      );
    }

    let experienceDocsToUpsert = await this.experienceMapper.mapArrayAsync(
      upsertList,
      AssetDocDto,
      ExperienceDoc,
    );

    experienceDocsToUpsert = experienceDocsToUpsert.map((doc) => ({
      ...doc,
      experienceId: experience.id,
    }));

    const experienceDocsToDelete = await this.experienceMapper.mapArrayAsync(
      deleteList,
      AssetDocDto,
      ExperienceDoc,
    );

    await Promise.all([
      this.experienceDocumentsRepository.softRemoveList(experienceDocsToDelete),
      this.experienceDocumentsRepository.saveMultipleWithAudit(
        experienceDocsToUpsert,
        user.id,
      ),
    ]);

    const latestExperienceDocs =
      await this.experienceDocumentsRepository.findAll({
        where: {
          experienceId: experience.id,
        },
      });

    return this.experienceMapper.mapArrayAsync(
      latestExperienceDocs,
      ExperienceDoc,
      AssetDocDto,
    );
  }

  async upsertExperienceInfoSections(
    idOrSlug: string,
    data: AssetInfoSectionDto[],
    user: AuthPayload,
  ): Promise<AssetInfoSectionDto[]> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    if (!data || data.length === 0) {
      // Handle the case where data is null or empty as needed.
      return [];
    }
    const experience = await this.setAutoDraftOnUpdate(
      idOrSlug,
      user,
      'Info Sections Updated',
    );
    const createList = data.filter(
      (item) => item.actionType === AssetActionType.CREATE,
    );
    const upsertList = data.filter(
      (item) =>
        item.actionType === AssetActionType.CREATE ||
        item.actionType === AssetActionType.UPDATE,
    );

    const deleteList = data.filter(
      (item) => item.actionType === AssetActionType.DELETE,
    );

    const existingSectionCount =
      await this.experienceInfoSectionsRepository.repo.count({
        where: { experienceId: experience.id },
      });

    if (
      existingSectionCount + createList.length - deleteList.length >
      SCHEMA_VALIDATIONS.DYNAMIC_SECTION.MAX_COUNT
    ) {
      throw new BadRequestException(
        `Cannot create more than ${SCHEMA_VALIDATIONS.DYNAMIC_SECTION.MAX_COUNT} info sections`,
      );
    }
    if (
      upsertList.length === 0 &&
      existingSectionCount - deleteList.length <
        SCHEMA_VALIDATIONS.DYNAMIC_SECTION.MIN_COUNT
    ) {
      throw new BadRequestException(
        `At least ${SCHEMA_VALIDATIONS.DYNAMIC_SECTION.MIN_COUNT} info section is required`,
      );
    }

    let experienceInfoSectionsToUpsert =
      await this.experienceMapper.mapArrayAsync(
        upsertList,
        AssetInfoSectionDto,
        ExperienceInfoSection,
      );

    experienceInfoSectionsToUpsert = experienceInfoSectionsToUpsert.map(
      (section) => ({
        ...section,
        experienceId: experience.id,
      }),
    );
    const experienceInfoSectionsToDelete =
      await this.experienceMapper.mapArrayAsync(
        deleteList,
        AssetInfoSectionDto,
        ExperienceInfoSection,
      );

    await Promise.all([
      this.experienceInfoSectionsRepository.softRemoveList(
        experienceInfoSectionsToDelete,
      ),
      this.experienceInfoSectionsRepository.saveMultipleWithAudit(
        experienceInfoSectionsToUpsert,
        user.id,
      ),
    ]);

    const latestExperienceInfoSections =
      await this.experienceInfoSectionsRepository.findAll({
        where: {
          experienceId: experience.id,
        },
      });

    return this.experienceMapper.mapArrayAsync(
      latestExperienceInfoSections,
      ExperienceInfoSection,
      AssetInfoSectionDto,
    );
  }

  async findExperienceBySlug(
    slug: string,
    user: AuthPayload,
  ): Promise<ViewExperienceDetailsDto> {
    const filterCondition = getfilterCondition(slug);
    if (!user?.active_role || user?.active_role === Role.CUSTOMER) {
      filterCondition.status = [ListingStatus.PUBLISHED, ListingStatus.EXPIRED];
    }
    const builder = this.experienceRepository.advanceFilterBuilder({
      where: filterCondition,
      relations: {
        images: true,
        infoSections: true,
        primaryLocation: true,
        documents: true,
        company: [
          'displayName',
          'description',
          'logo',
          'slug',
        ] as ClassProperty<Company>,
        category: ['name', 'slug'] as ClassProperty<Category>,
        priceOptions: [
          'price',
          'isDefault',
          'name',
        ] as ClassProperty<PriceOption>,
      },
      sort: [{ ['infoSections.order']: 'ASC', ['documents.order']: 'ASC' }],
    });
    if (user?.id) {
      builder
        .leftJoinAndSelect(
          'al.wishlist',
          'wishlist',
          'wishlist.experienceId=al.id AND wishlist.userId =:userId',
          { userId: user.id },
        )
        .leftJoinAndSelect(
          'al.experienceReferrals',
          'referral',
          'referral.email=:email',
          { email: user.email },
        );
    }

    const experience = await builder.getOne();
    if (!experience) {
      throw new BadRequestException('Experience Not Found');
    }

    return this.experienceMapper.mapAsync(
      experience,
      Experience,
      ViewExperienceDetailsDto,
    );
  }

  // TODO - to do this in transaction scope - Atomically.
  public async addExperience(
    data: CreateExperienceDto,
    user: AuthPayload,
  ): Promise<ViewExperienceDetailsDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const experience = this.experienceMapper.map(
      data,
      CreateExperienceDto,
      Experience,
    );
    // Check if the experience with same name already exists
    const experienceExists = await this.experienceRepository.findOne({
      where: {
        slug: experience.slug,
      },
    });
    if (experienceExists) {
      throw new BadRequestException(
        'Experience with similar name already exists',
      );
    }
    experience.companyId = user.active_companyId;
    experience.isRefundable = true;
    // try/catch???
    if (data.images && data.images.length > 0) {
      const experienceImages = data.images.map((img) => {
        const experienceImg = this.experienceMapper.map(
          img,
          CreateImageDto,
          ExperienceImage,
        );
        return experienceImg;
      });

      experience.images =
        await this.experienceImagesRepository.createMultipleWithAudit(
          experienceImages,
          user.id,
        );
    } else {
      // throw error for required images - this should be validated by Joi already
      // before it gets here.
    }
    if (experience.primaryLocation) {
      experience.primaryLocation.createdById = user.id;
    }
    experience.priceOptions = [
      {
        name: DEFAULTS.PRICE_OPTION_NAME,
        description: DEFAULTS.PRICE_OPTION_NAME,
        price: data.bookingPrice,
        isDefault: true,
        createdById: user.id,
      } as ExperiencePriceOption,
    ];

    experience.slotOptions = [
      {
        name: DEFAULTS.SLOT_OPTION_NAME,
        quantity: data.quantity,
        startTime: DEFAULTS.SLOT_START_TIME,
        isDefault: false,
        isAllDay: true,
        createdById: user.id,
      } as ExperienceSlotOption,
    ];
    const createdExperience = await this.experienceRepository.saveWithAudit(
      experience,
      user.id,
    );

    return this.experienceMapper.mapAsync(
      createdExperience,
      Experience,
      ViewExperienceDetailsDto,
    );
  }

  async findExperiences(
    assetFilter: AssetFilterDto,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewAssetListingDto>> {
    const filter = new BaseFilterDto<Experience>();

    //FIXME: map assetfilter to filter to make things work
    filter.search = assetFilter.search;
    filter.limit = assetFilter.pageSize;
    filter.page = assetFilter.page;
    filter.searchColumns = ['name', 'description', 'shortDescription'];
    filter.relations = {
      images: true,
      primaryLocation: true,
      company: [
        'displayName',
        'description',
        'logo',
        'slug',
      ] as ClassProperty<Company>,
      priceOptions: ['price', 'isDefault'] as ClassProperty<PriceOption>,
      category: ['name', 'slug'] as ClassProperty<Category>,
    };

    switch (assetFilter.sort) {
      case AssetSortType.NAME_ASCENDING:
        filter.sort = [{ name: 'ASC' }, { listingDate: 'DESC' }];
        break;
      case AssetSortType.NAME_DESCENDING:
        filter.sort = [{ name: 'DESC' }, { listingDate: 'DESC' }];
        break;
      case AssetSortType.PRICE_HIGH_TO_LOW:
        filter.sort = [{ bookingPrice: 'DESC' }, { listingDate: 'DESC' }];
        break;
      case AssetSortType.PRICE_LOW_TO_HIGH:
        filter.sort = [{ bookingPrice: 'ASC' }, { listingDate: 'DESC' }];
        break;
      case AssetSortType.NEWEST_ARRIVAL:
        filter.sort = [{ listingDate: 'DESC' }];
        break;
      case AssetSortType.POPULARITY:
        filter.sort = [{ avgRating: 'DESC' }, { listingDate: 'DESC' }];
        break;
      default:
        filter.sort = [{ listingDate: 'DESC' }];
    }

    filter.where = filter.where ?? {};
    if (assetFilter.tags) {
      filter.where.tags = assetFilter.tags;
    }
    if (assetFilter.vendors) {
      filter.where['Company.Slug'] = assetFilter.vendors;
    }
    if (assetFilter.categories) {
      filter.where['Category.Slug'] = assetFilter.categories;
    }
    if (assetFilter.minPrice) {
      filter.where['bookingPrice$gte'] = assetFilter.minPrice;
    }
    if (assetFilter.maxPrice) {
      filter.where['bookingPrice$lt'] = assetFilter.maxPrice;
    }
    if (assetFilter.companyId) {
      filter.where['Company.Id'] = assetFilter.companyId;
    }
    if (assetFilter.status) {
      filter.where['status'] = assetFilter.status;
    }

    const builder = this.experienceRepository.advanceFilterBuilder(filter);
    if (assetFilter.startDate || assetFilter.endDate) {
      const startDate = assetFilter.startDate
        ? moment(assetFilter.startDate).format('YYYY-MM-DD')
        : moment().format('YYYY-MM-DD');
      const endDate = assetFilter.endDate
        ? moment(assetFilter.endDate).format('YYYY-MM-DD')
        : '2099-12-31';
      builder.andWhere(
        `al.dateRange && daterange('${startDate}','${endDate}','[]')`,
      );
    }
    if (assetFilter.city || assetFilter.state) {
      builder.andWhere(
        new Brackets((qb) => {
          if (assetFilter.city) {
            qb.where('primaryLocation.city=:city', {
              city: assetFilter.city,
            });
          }
          if (assetFilter.state) {
            qb.orWhere('primaryLocation.state=:state', {
              state: assetFilter.state,
            });
          }
        }),
      );
    }
    if (user && user.active_role === Role.CUSTOMER) {
      builder.leftJoinAndSelect(
        'al.wishlist',
        'wishlist',
        'wishlist.experienceId=al.id AND wishlist.userId =:userId',
        { userId: user.id },
      );
    }
    if (!user || user.active_role === Role.CUSTOMER) {
      builder.innerJoin(
        'al.schedule',
        'schedule',
        'schedule.experienceId=al.id',
      );
    }

    const totalCount = await builder.getCount();
    const experiences = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.experienceMapper.mapArrayAsync(
        experiences,
        Experience,
        ViewAssetListingDto,
      ),
    };
  }

  async filterExperiences(
    filter: BaseFilterDto<Experience>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewAssetListingDto>> {
    if (user.active_role === Role.VENDOR) {
      filter.where.companyId = user.active_companyId;
    }
    if (filter.where['categoryName']) {
      filter.where['category.name'] = filter.where['categoryName'];
      delete filter.where['categoryName'];
    }
    if (user.active_role === Role.ADMIN && filter.where['companyName']) {
      filter.where['company.displayName'] = filter.where['companyName'];
      delete filter.where['companyName'];
    }

    // Sorting
    let sortDateRange;
    filter.sort?.forEach((sort) => {
      if (sort['categoryName']) {
        sort['category.name'] = sort['categoryName'];
        delete sort['categoryName'];
      }
      if (sort['companyName']) {
        sort['company.displayName'] = sort['companyName'];
        delete sort['companyName'];
      }
      if (sort['endDate']) {
        sortDateRange = sort['endDate'];
        delete sort['endDate'];
      }
    });

    // Relations
    filter.relations = {
      images: true,
      primaryLocation: true,
      company: [
        'displayName',
        'description',
        'logo',
        'slug',
      ] as ClassProperty<Company>,
      priceOptions: ['price', 'isDefault'] as ClassProperty<PriceOption>,
      category: ['name', 'slug'] as ClassProperty<Category>,
      statusHistory: true,
    };
    filter.searchColumns = ['name', 'description', 'shortDescription'];

    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];

    const builder = this.experienceRepository.advanceFilterBuilder(filter);
    if (user.active_role === Role.ADMIN) {
      builder.andWhere(
        new Brackets((qb) => {
          qb.where('al.status!=:draftStatus', {
            draftStatus: ListingStatus.DRAFT,
          });
          qb.orWhere('statusHistory.id is not null');
        }),
      );
    }
    if (sortDateRange) {
      builder
        .addSelect('upper(al.dateRange)', 'enddate')
        .addOrderBy('enddate', sortDateRange);
    }

    const totalCount = await builder.getCount();
    const experiences = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.experienceMapper.mapArrayAsync(
        experiences,
        Experience,
        ViewAssetListingDto,
      ),
    };
  }

  //FIXME:Add check for Admin( with no company id)
  async removeExperience(
    id: string,
    user: AuthPayload,
  ): Promise<DeleteResponse> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: {
        id,
        companyId: user.active_companyId,
      },
      relationLoadStrategy: 'query',
      relations: {
        images: true,
        documents: true,
        infoSections: true,
        priceOptions: true,
        slotOptions: true,
        experienceReferrals: true,
        wishlist: true,
      },
    });

    // Do in parallel Promise.all
    const [updatedExperience, deletedExperience] = await Promise.all([
      this.experienceRepository.update(id, {
        slug: `${experience.slug}-${Date.now()}`,
        updatedById: user.id,
      }),
      this.experienceRepository.softRemove(experience),
    ]);

    return { deletedId: deletedExperience.id };
  }

  async addExperienceToWishlist(slug: string, createdByUserId: string) {
    //TODO: Optimize query
    const [selectQuery, params] = this.experienceRepository.repo
      .createQueryBuilder('experience')
      .select('experience.id', 'experienceId')
      .addSelect(':userId', 'userId')
      .where('slug = :slug', { slug: slug })
      .setParameter('userId', createdByUserId)
      .getQueryAndParameters();

    const wishlist = await this.experienceWishlistRepository.repo.query(
      `INSERT INTO experience_wishlist (experience_id,user_id) ${selectQuery}`,
      params,
    );

    return MESSAGE.WISHLIST_SUCCESS;
  }

  async removeExperienceFromWishlist(slug: string, createdByUserId: string) {
    const [selectQuery, params] = this.experienceRepository.repo
      .createQueryBuilder('experience')
      .select('experience.id', 'experienceId')
      .where('slug = :slug', { slug: slug })
      .getQueryAndParameters();

    const delteResult = await this.experienceWishlistRepository.repo.query(
      `DELETE FROM experience_wishlist where experience_id = (${selectQuery}) AND user_id = '${createdByUserId}'`,
      params,
    );

    return MESSAGE.WISHLIST_REMOVE;
  }

  async getExperienceRatingAttributes() {
    const ratingAttributes =
      await this.experienceRatingAttributeRepository.findAll();
    // return ratingAttributes;

    const mappedRatingAttributes = await this.experienceMapper.mapArrayAsync(
      ratingAttributes,
      ExperienceRatingAttribute,
      ViewAssetAttributeDto,
    );

    const totalCount = mappedRatingAttributes.length;
    return {
      totalCount,
      rows: mappedRatingAttributes,
    };
  }

  async addExperienceRatingAttribute(
    experienceAttributeDto: CreateAssetAttributeDto,
    userId: string,
  ) {
    const mappedExperienceAttribute = this.experienceMapper.map(
      experienceAttributeDto,
      CreateAssetAttributeDto,
      ExperienceRatingAttribute,
    );
    mappedExperienceAttribute.createdById = userId;

    const createdAttribute = await this.experienceRatingAttributeRepository.repo
      .createQueryBuilder()
      .insert()
      .into(ExperienceRatingAttribute)
      .values(mappedExperienceAttribute)
      .orUpdate(['deleted_at', 'created_by_id'], ['name'], {
        skipUpdateIfNoValuesChanged: true,
        upsertType: 'on-duplicate-key-update',
      })
      .returning(['id'])
      .execute();
    experienceAttributeDto.id = createdAttribute.identifiers[0].id;

    return experienceAttributeDto;
  }

  async removeExperienceRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const attribute =
      await this.experienceRatingAttributeRepository.findOneOrThrowError({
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
      await this.experienceRatingAttributeRepository.softRemoveWithAudit(
        attribute,
        removedByUserId,
      );

    // Decrement Sum and Count in Experience entity corresponding to each attributeStat(ExperienceRatingStats)
    const promises = [];
    for (const attributeStat of attribute.attributeStats) {
      promises.push(
        this.experienceRepository.decrement(
          { id: attributeStat.experienceId },
          'ratingsSum',
          attributeStat.sum,
        ),
        this.experienceRepository.decrement(
          { id: attributeStat.experienceId },
          'ratingsCount',
          attributeStat.count,
        ),
      );
    }

    await Promise.all(promises);

    return { deletedId: deletedAttribute.id };
  }

  async getExperienceRatings(experienceId: string) {
    const ratings = await this.experienceRatingAttributeRepository.repo
      .createQueryBuilder('ratingAttribute')
      // .where('attributeStats.experienceId=:experienceId', { experienceId })
      .leftJoinAndSelect(
        'ratingAttribute.attributeStats',
        'attributeStats',
        'attributeStats.experienceId=:experienceId',
        { experienceId },
      )
      .getMany();

    const mappedRatings = await this.experienceMapper.mapArrayAsync(
      ratings,
      ExperienceRatingAttribute,
      AssetAverageRatingDto,
    );

    const totalCount = mappedRatings.length;
    return {
      totalCount,
      rows: mappedRatings,
    };
  }

  async getExperienceReviews(
    filter: PaginationFilterDto,
    experienceId: string,
  ) {
    const page = filter.page ?? PAGINATION.PAGE;
    const pageSize = filter.pageSize ?? PAGINATION.LIMIT;

    const [reviews, totalCount] =
      await this.experienceReviewRepository.repo.findAndCount({
        where: {
          experienceId: experienceId,
          reviewType: ReviewType.REVIEW,
        },
        relations: {
          user: true,
          experienceRatings: {
            ratingAttribute: true,
          },
          experience: { company: true },
          childReviews: true,
        },
        select: {
          user: {
            firstName: true,
            lastName: true,
            profilePic: {
              publicUrl: true,
            },
          },
          experience: { id: true, company: { displayName: true } },
        },
        order: { createdAt: 'DESC' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      });
    // return reviews;

    const mappedReviews = await this.experienceMapper.mapArrayAsync(
      reviews,
      ExperienceReview,
      ViewAssetReviewDto,
    );

    // Filter comments from child reviews and set full name to company name
    mappedReviews.forEach((review) => {
      review.childReviews = review.childReviews.filter((childReview) => {
        if (childReview.reviewType === ReviewType.COMMENT) {
          childReview.fullName = reviews[0].experience.company.displayName;
          return childReview;
        }
      });
    });

    return {
      totalCount,
      page: page,
      limit: pageSize,
      rows: mappedReviews,
    };
  }

  async addExperienceReview(
    reviewData: CreateAssetReviewDto,
    userId: string,
    bookingNumber: string,
  ) {
    // reviewData.userId = userId;
    // reviewData.experienceId = experienceId;

    const booking = await this.bookingRepository.findOneOrThrowError({
      where: { bookingNumber: bookingNumber },
      select: {
        id: true,
        userId: true,
        assetId: true,
        assetType: true,
        status: true,
      },
    });

    if (booking.userId !== userId) {
      throw new BadRequestException('You have not Bought this Experience');
    }
    if (booking.assetType !== AssetType.EXPERIENCE) {
      throw new BadRequestException(
        'This Asset Type is not available in your Booking',
      );
    }
    if (booking.status !== BookingStatusType.COMPLETED) {
      throw new BadRequestException('You have not completed this Experience');
    }

    const experienceReview = this.experienceMapper.map(
      reviewData,
      CreateAssetReviewDto,
      ExperienceReview,
    );

    // try/catch???
    if (reviewData.ratings && reviewData.ratings.length > 0) {
      const experienceRatings = reviewData.ratings.map((rating) => {
        const experienceRating = this.experienceMapper.map(
          rating,
          CreateAssetRatingDto,
          ExperienceReviewRating,
        );
        return experienceRating;
      });

      experienceReview.experienceRatings = experienceRatings;
    } else {
      // throw error for required ratings - this should be validated by Joi already
      // before it gets here.
    }

    experienceReview.userId = userId;
    experienceReview.experienceId = booking.assetId;
    experienceReview.bookingId = booking.id;

    // Create Feedback
    if (reviewData.feedback) {
      const feedback = new ExperienceReview();
      feedback.userId = userId;
      feedback.experienceId = booking.assetId;
      feedback.bookingId = booking.id;
      feedback.review = reviewData.feedback;
      feedback.reviewType = ReviewType.FEEDBACK;
      feedback.createdById = userId;

      experienceReview.childReviews = [feedback];
    }

    const createdExperienceReview =
      await this.experienceReviewRepository.saveWithAudit(
        experienceReview,
        userId,
      );

    // return createdExperienceReview;

    return reviewData;
  }

  async removeExperienceReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const review = await this.experienceReviewRepository.findOneOrThrowError({
      where: {
        id: reviewId,
      },
      relations: {
        experienceRatings: true,
      },
    });

    const deletedReview =
      await this.experienceReviewRepository.softRemoveWithAudit(
        review,
        removedByUserId,
      );

    return { deletedId: deletedReview.id };
  }

  async getExperienceReviewDetails(
    user: AuthPayload,
    id: string,
    isBookingId: boolean,
  ): Promise<ViewAssetReviewDetailsDto> {
    const filterCondition: FindOptionsWhere<ExperienceReview> = isBookingId
      ? { bookingId: id }
      : { id: id };

    const review = await this.experienceReviewRepository.findOneOrThrowError({
      where: {
        ...filterCondition,
        reviewType: ReviewType.REVIEW,
      },
      relations: {
        experienceRatings: {
          ratingAttribute: true,
        },
        childReviews: true,
      },
    });
    // return review;

    // Make left join of experienceRatings with ratingAttribute
    // and make ratings value null if not found in review

    const ratingAttributes =
      await this.experienceRatingAttributeRepository.findAll();

    ratingAttributes.forEach((attribute) => {
      const foundRating = review.experienceRatings.find(
        (rating) => rating.ratingAttributeId === attribute.id,
      );
      if (!foundRating) {
        review.experienceRatings.push({
          value: null,
          ratingAttribute: attribute,
        } as ExperienceReviewRating);
      }
    });

    const mappedReview = await this.experienceMapper.mapAsync(
      review,
      ExperienceReview,
      ViewAssetReviewDto,
    );

    // Filter comments from child reviews if user is not the creator
    if (
      !user ||
      (user.active_role === Role.CUSTOMER && user.id !== review.userId)
    ) {
      mappedReview.childReviews = mappedReview.childReviews.filter(
        (childReview) => childReview.reviewType === ReviewType.COMMENT,
      );
    }

    return mappedReview;
  }

  async addReviewComment(
    reviewId: string,
    commentDto: CreateReviewCommentDto,
    user: AuthPayload,
  ): Promise<CreateReviewCommentDto> {
    const review = await this.experienceReviewRepository.findOneOrThrowError({
      where: { id: reviewId, reviewType: ReviewType.REVIEW },
      select: {
        experience: { companyId: true },
      },
      relations: { experience: true },
    });

    // Check Validations
    if (review.experience.companyId !== user.active_companyId) {
      throw new BadRequestException(
        'You can only comment on reviews of your own experience',
      );
    }

    const reviewComment = new ExperienceReview();
    reviewComment.review = commentDto.comment;
    reviewComment.userId = user.id;
    reviewComment.experienceId = review.experienceId;
    reviewComment.bookingId = review.bookingId;
    reviewComment.parentReviewId = review.id;
    reviewComment.reviewType = ReviewType.COMMENT;

    await this.experienceReviewRepository.saveWithAudit(reviewComment, user.id);

    return commentDto;
  }

  async updateExperienceStatus(
    idOrSlug: string,
    user: AuthPayload,
    status: ListingStatus,
    remarks?: string,
  ): Promise<string> {
    if (!isStatusAllowedForRole(user.active_role, status)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
      relations: { infoSections: true },
      select: {
        id: true,
        name: true,
        status: true,
        companyId: true,
        commission: true,
        minimumPrice: true,
        maximumPrice: true,
        isApproved: true,
        isRefundable: true,
      },
    });
    if (!experience) {
      throw new BadRequestException('Experience Not Found');
    }

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      experience.companyId,
    );

    if (
      !isStatusAllowedForUpdate(experience.status, status) ||
      (status === ListingStatus.PUBLISHED && !experience.isApproved)
    ) {
      throw new BadRequestException(`Update to ${status} not allowed.`);
    }
    const updates: DeepPartial<Experience> = { status, updatedById: user.id };

    switch (status) {
      case ListingStatus.APPROVED: {
        const validation = checkRequired<Experience>(experience, [
          'commission',
          'minimumPrice',
          'maximumPrice',
        ]);
        if (!validation.isValid) {
          throw new BadRequestException(validation.error);
        }
        updates.isApproved = true;
        break;
      }
      case ListingStatus.DRAFT: {
        updates.isApproved = false;
        break;
      }
      case ListingStatus.PUBLISHED: {
        //check if the experience has atleast one schedule
        const schedules = await this.experienceScheduleRepository.repo.count({
          where: {
            experienceId: experience.id,
            startDate: MoreThanOrEqual(new Date()),
          },
        });
        if (schedules === 0) {
          throw new BadRequestException(MESSAGE.PUBLISH_WITHOUT_SCHEDULE);
        }
        updates.listingDate = moment().toDate();
        break;
      }
      case ListingStatus.PENDING: {
        if (
          experience.infoSections.length <
            SCHEMA_VALIDATIONS.DYNAMIC_SECTION.MIN_COUNT ||
          experience.isRefundable === null ||
          experience.isRefundable === undefined
        ) {
          throw new BadRequestException(MESSAGE.PUBLISH_WITH_INCOMPLETE_DATA);
        }
        break;
      }
      default:
        break;
    }

    await this.experienceRepository.update({ id: experience.id }, updates);
    await this.experienceStatusHistoryRepository.save({
      experienceId: experience.id,
      status,
      createdById: user.id,
      remarks,
    });
    if (status !== ListingStatus.DRAFT) {
      await EmailHelper.getInstance().sendUpdateAssetStatusMail(
        status,
        user.active_role,
        'experience',
        vendorEmail,
        experience.name,
        remarks,
      );
    }

    return `Experience status successfully update to ${status}`;
  }

  private completeReferralUrl(slug: string, referralCode: string) {
    return FRONTEND_URL + '/experience/' + slug + '?ref=' + referralCode;
  }

  async getSharingDetails(idOrSlug: string): Promise<AssetSharingDetailsDto> {
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
    });
    if (!experience) {
      throw new BadRequestException('Asset Not Found');
    }

    const completeUrl = this.completeReferralUrl(
      experience.slug,
      experience.referralCode,
    );

    return {
      isRequestOnly: experience.isRequestOnly,
      referralUrl: experience.isRequestOnly ? completeUrl : null,
    };
  }

  async updateSharingDetails(
    idOrSlug: string,
    record: AssetSharingDetailsDto,
    user: AuthPayload,
  ): Promise<AssetSharingDetailsDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    let message_ = 'Access Restricted to Asset';

    if (record.isRequestOnly) {
      const experience = await this.experienceRepository.findOneOrThrowError({
        where: getfilterCondition(idOrSlug),
      });

      if (record.whitelistedEmails?.length > 0) {
        const experienceReferrals = record.whitelistedEmails.map((email) => {
          let referral = new ExperienceReferral();
          referral.experienceId = experience.id;
          referral.email = email;
          referral.source = ReferralSourceType.WHITELIST;
          referral.requestStatus = ReferralRequestStatus.APPROVED;
          referral.createdById = user.id;
          return referral;
        });

        const createdExperienceReferrals =
          await this.experienceReferralRepository.repo.upsert(
            experienceReferrals,
            ['email', 'experienceId'],
          );

        message_ = 'Emails Successfully Added to Whitelist';
        // Send email to all whitelisted emails --> Not Sending Now
      }

      if (experience.isRequestOnly) {
        return {
          isRequestOnly: experience.isRequestOnly,
          referralUrl: this.completeReferralUrl(
            experience.slug,
            experience.referralCode,
          ),
          message_: message_,
        };
      } else if (experience.referralCode) {
        await this.experienceRepository.update(getfilterCondition(idOrSlug), {
          isRequestOnly: true,
          updatedById: user.id,
        });

        const completeUrl = this.completeReferralUrl(
          experience.slug,
          experience.referralCode,
        );

        return {
          isRequestOnly: true,
          referralUrl: completeUrl,
          message_: message_,
        };
      }

      const generatedCode = Date.now().toString();
      await this.experienceRepository.update(getfilterCondition(idOrSlug), {
        isRequestOnly: true,
        referralCode: generatedCode,
        updatedById: user.id,
      });

      const completeUrl = this.completeReferralUrl(
        experience.slug,
        generatedCode,
      );

      return {
        isRequestOnly: true,
        referralUrl: completeUrl,
        message_: message_,
      };
    } else {
      await this.experienceRepository.update(getfilterCondition(idOrSlug), {
        isRequestOnly: false,
        updatedById: user.id,
      });
      return {
        isRequestOnly: false,
        referralUrl: null,
        message_: 'Asset is Publicly Visible Now',
      };
    }
  }

  async addExperienceReferralRequest(
    referralData: AssetReferralDto,
    user: AuthPayload,
    experienceId: string,
  ) {
    // referralData.userId = userId;
    // referralData.experienceId = assetId;

    const experience = await this.experienceRepository.findOneOrThrowError({
      where: { id: experienceId },
      select: {
        name: true,
        isRequestOnly: true,
        referralCode: true,
        companyId: true,
      },
    });

    // If Source is referral then check the referral Code
    if (referralData.source === ReferralSourceType.REFERRAL) {
      if (!experience.isRequestOnly) {
        throw new BadRequestException(MESSAGE.INVALID_REFERRAL_REQUEST);
      }
      if (experience.referralCode !== referralData.referralCode) {
        throw new BadRequestException(MESSAGE.INVALID_DATA);
      }
    }

    // Check if the user has already requested for referral in last 15 days
    const pastReferralRequest = await this.experienceReferralRepository.findOne(
      {
        where: {
          email: user.email,
          experienceId,
        },
      },
    );

    if (
      pastReferralRequest &&
      moment(pastReferralRequest.updatedAt) > moment().subtract(15, 'days')
    ) {
      throw new BadRequestException(
        'You have already requested for referral. You can request again after 15 days.',
      );
    }

    const experienceReferral = this.experienceMapper.map(
      referralData,
      AssetReferralDto,
      ExperienceReferral,
    );

    experienceReferral.userId = user.id;
    experienceReferral.experienceId = experienceId;
    experienceReferral.email = user.email;
    experienceReferral.createdById = user.id;
    experienceReferral.deletedAt = null;
    experienceReferral.updatedAt = new Date();

    const createdExperienceReferral =
      await this.experienceReferralRepository.repo.upsert(experienceReferral, [
        'email',
        'experienceId',
      ]);

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      experience.companyId,
    );

    await EmailHelper.getInstance().sendReferralRequestStatusMail(
      'REFERRAL_REQUESTED',
      AssetType.EXPERIENCE,
      vendorEmail,
      experience.name,
      user.email,
      Role.VENDOR,
    );

    // TODO: Send email to user
    await EmailHelper.getInstance().sendReferralRequestStatusMail(
      'REFERRAL_USER',
      AssetType.EXPERIENCE,
      user.email,
      experience.name,
      user.email,
      Role.CUSTOMER,
    );

    return referralData;
  }

  async updateRefundRemarks(
    idOrSlug: string,
    data: AssetRefundRemarksDto,
    user: AuthPayload,
  ): Promise<AssetRefundRemarksDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const updates: DeepPartial<Experience> = {
      refundRemarks: data.refundRemarks,
      updatedById: user.id,
    };

    await this.experienceRepository.update(
      getfilterCondition(idOrSlug),
      updates,
    );

    return data;
  }

  async getRefundPolicy(idOrSlug: string): Promise<AssetRefundDto> {
    const experience = await this.experienceRepository.findOne({
      where: getfilterCondition(idOrSlug),
      select: {
        id: true,
        isRefundable: true,
        refundRemarks: true,
        refundPolicies: {
          id: true,
          value: true,
          days: true,
          hours: true,
          order: true,
        },
      },
      relations: {
        refundPolicies: true,
      },
    });

    const refundPolicy = this.experienceMapper.map(
      experience,
      Experience,
      AssetRefundDto,
    );

    return refundPolicy;
  }

  async getAllPoliciesOfExperience(
    experienceId: string,
  ): Promise<ExperienceRefundPolicy[]> {
    const allPolicies = await this.experienceRefundPolicyRepository.findAll({
      where: { experienceId },
      select: { value: true, days: true, hours: true, order: true, id: true },
      order: { order: 'ASC' },
    });

    return allPolicies;
  }

  async updateRefundPolicy(
    id: string,
    data: AssetRefundPolicyDto_,
    user: AuthPayload,
  ): Promise<AssetRefundPolicyDto_> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    //check if all policies have unique order
    const uniqueOrders = new Set(data.policies?.map((p) => p.order));
    if (uniqueOrders.size !== (data.policies?.length ?? 0)) {
      throw new BadRequestException('Policies should have unique order');
    }

    // check if policicy days, hours and and value are in order
    if (data.policies) {
      data.policies
        .sort((a, b) => a.order - b.order)
        .find((policy, index) => {
          if (index !== 0) {
            const prevPolicy = data.policies[index - 1];
            if (
              policy.value >= prevPolicy.value ||
              policy.days > prevPolicy.days ||
              (policy.days === prevPolicy.days &&
                policy.hours >= prevPolicy.hours)
            ) {
              throw new BadRequestException(
                `Policies' and day, hours and  percentage refund amount should be in order`,
              );
            }
          }
        });
    }

    const experience = await this.experienceRepository.findOneOrThrowError({
      where: { id },
      select: { id: true, isRefundable: true, refundRemarks: true },
    });
    // get all policies of experience
    const allPolicies = await this.getAllPoliciesOfExperience(id);

    let policiesToBeDeleted = [];
    let policiesToBeUpdated = [];
    if (data.nonRefundable) {
      policiesToBeDeleted = allPolicies;
    } else {
      policiesToBeDeleted = allPolicies.filter(
        (policy) => !data.policies.some((p) => p.id === policy.id),
      );
      policiesToBeUpdated = (
        await this.experienceMapper.mapArrayAsync(
          data.policies,
          AssetRefundPolicyDto,
          ExperienceRefundPolicy,
        )
      ).map((policy) => {
        return { ...policy, experienceId: id };
      });
    }

    if (policiesToBeDeleted.length > 0) {
      await this.experienceRefundPolicyRepository.softRemoveListWithAudit(
        policiesToBeDeleted,
        user.id,
      );
    }
    if (policiesToBeUpdated.length > 0) {
      await this.experienceRefundPolicyRepository.saveMultipleWithAudit(
        policiesToBeUpdated,
        user.id,
      );
    }
    await this.experienceRepository.update(id, {
      refundRemarks: data.refundRemarks ?? experience.refundRemarks,
      isRefundable:
        data.nonRefundable !== null
          ? !data.nonRefundable
          : experience.isRefundable,
      updatedById: user.id,
    });

    return {
      refundRemarks: data.refundRemarks,
      policies: data.nonRefundable
        ? []
        : await this.getAllPoliciesOfExperience(id),
      nonRefundable: data.nonRefundable,
    };
  }

  async createPriceOption(idOrSlug, option: CreatePriceOptionDto, user) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
    });
    if (
      option.price < experience.minimumPrice ||
      option.price > experience.maximumPrice
    ) {
      throw new BadRequestException(
        `Price should be between ${experience.minimumPrice} and ${experience.maximumPrice}`,
      );
    }
    const priceOption = await this.experienceMapper.map(
      option,
      PriceOptionDto,
      ExperiencePriceOption,
    );
    priceOption.experienceId = experience.id;
    priceOption.createdById = user.id;
    if (option.isDefault) {
      await this.experiencePriceOptionRepository.repo
        .createQueryBuilder()
        .update(ExperiencePriceOption)
        .set({ isDefault: false })
        .where('experience_id = :pid', { pid: priceOption.experienceId })
        .andWhere('is_default = true')
        .andWhere('deleted_at is NULL')
        .execute();
    }

    const isDuplicate = await this.experiencePriceOptionRepository.findOne({
      where: {
        experienceId: experience.id,
        name: option.name,
      },
      select: { id: true },
    });
    if (isDuplicate) {
      throw new BadRequestException('Option with same name already exists');
    }

    const createdOption = await this.experiencePriceOptionRepository.repo
      .createQueryBuilder()
      .insert()
      .into(ExperiencePriceOption)
      .values(priceOption)
      .orUpdate(
        ['deleted_at', 'is_default', 'description', 'price', 'updated_at'],
        ['experience_id', 'name'],
        {
          skipUpdateIfNoValuesChanged: true,
          upsertType: 'on-duplicate-key-update',
        },
      )
      .returning(['id'])
      .execute();
    option.id = createdOption.raw[0].id;

    const existingEligibleSlots = (
      await this.experienceCustomSlotRepository.repo
        .createQueryBuilder('slots')
        .leftJoinAndSelect('slots.schedule', 'schedule')
        .where('schedule.experienceId = :id', { id: experience.id })
        .andWhere('schedule.startDate >= :date', { date: getToday() })
        .leftJoinAndSelect(
          'slots.priceOptions',
          'priceOption',
          'priceOption.name = :name',
          { name: option.name },
        )
        .getMany()
    ).filter((slot) => slot.priceOptions.length === 0);

    if (existingEligibleSlots.length > 0) {
      const customPrices = existingEligibleSlots.map((slot) => {
        return {
          priceOptionId: option.id,
          slotId: slot.id,
          price: option.price,
          name: option.name,
          createdById: user.id,
          isActive: option.updateExistingSlots,
        } as ExperienceCustomPrice;
      });
      await this.experienceCustomPriceRepository.saveMultipleWithAudit(
        customPrices,
        user.id,
      );
    }
    return option;
  }

  async updatePriceOption(
    optionId: string,
    option: PriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const priceOption =
      await this.experiencePriceOptionRepository.findOneOrThrowError({
        where: {
          id: optionId,
        },
        relations: { experience: true }, //customPrices: option.updateExisting
        select: {
          id: true,
          experienceId: true,
          customPrices: true,
          experience: { id: true, minimumPrice: true, maximumPrice: true },
        },
      });
    if (
      option.price &&
      (option.price < priceOption.experience.minimumPrice ||
        option.price > priceOption.experience.maximumPrice)
    ) {
      throw new BadRequestException(
        `Price should be between ${priceOption.experience.minimumPrice} and ${priceOption.experience.maximumPrice}`,
      );
    }

    if (option.isDefault) {
      await this.experiencePriceOptionRepository.repo
        .createQueryBuilder()
        .update(ExperiencePriceOption)
        .set({ isDefault: false })
        .where('experience_id = :pid', { pid: priceOption.experienceId })
        .andWhere('id != :id', { id: optionId })
        .andWhere('is_default = true')
        .andWhere('deleted_at is NULL')
        .execute();
    }
    // delete option.updateExisting;
    const updates: DeepPartial<ExperiencePriceOption> = {
      ...option,
      updatedById: user.id,
    };
    const updatedOption = await this.experiencePriceOptionRepository.update(
      optionId,
      updates,
    );

    return this.experienceMapper.mapAsync(
      updates,
      ExperiencePriceOption,
      PriceOptionDto,
    );
  }

  async getPriceOptions(experienceId: string): Promise<PriceOptionDto[]> {
    const options = await this.experiencePriceOptionRepository.findAll({
      where: { experienceId: experienceId },
      order: { updatedAt: 'DESC' },
    });
    return this.experienceMapper.mapArrayAsync(
      options,
      ExperiencePriceOption,
      PriceOptionDto,
    );
  }

  //Add vendor restriction
  async removePriceOption(
    id: string,
    user: AuthPayload,
  ): Promise<DeleteResponse> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const option =
      await this.experiencePriceOptionRepository.findOneOrThrowError({
        where: {
          id,
        },
      });

    if (option.isDefault) {
      throw new BadRequestException('Default option cannot be deleted');
    }

    const deletedOption =
      await this.experiencePriceOptionRepository.softRemoveWithAudit(
        { id, createdById: user.id },
        user.id,
      );

    return { deletedId: deletedOption.id };
  }

  async setCommission(
    id: string,
    data: CommissionDto,
    userId,
  ): Promise<CommissionDto> {
    //TODO:Add min and max price check
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: { id },
      select: { bookingPrice: true, status: true },
    });
    if (experience.status === ListingStatus.PUBLISHED) {
      throw new BadRequestException(
        'Commission, Min Price and Max Price cannot be updated for published experience. First Unlist the experience to update any of these.',
      );
    }
    if (
      (data.minPrice && data.minPrice > experience.bookingPrice) ||
      (data.maxPrice && data.maxPrice < experience.bookingPrice)
    ) {
      throw new BadRequestException(
        'Regular price should be between the Minimum and Maximum price range.',
      );
    }
    const mappedExperience = await this.experienceMapper.mapAsync(
      data,
      CommissionDto,
      Experience,
    );
    const result = await this.experienceRepository.update(id, {
      ...mappedExperience,
      updatedById: userId,
    });
    return data;
  }

  async updatePrice(
    id: string,
    price: number,
    user: AuthPayload,
  ): Promise<number> {
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: { id, companyId: user.active_companyId },
      select: { minimumPrice: true, maximumPrice: true },
    });
    if (
      (experience.maximumPrice && price > experience.maximumPrice) ||
      (experience.minimumPrice && price < experience.minimumPrice)
    ) {
      throw new BadRequestException(
        'Regular price should be between the Minimum and Maximum price range.',
      );
    }

    const result = await this.experienceRepository.update(id, {
      bookingPrice: price,
      updatedById: user.id,
    });
    return price;
  }

  async getCommission(id: string, companyId: string): Promise<CommissionDto> {
    let filterCondition = getfilterCondition(id);
    if (companyId) {
      filterCondition.companyId = companyId;
    }
    const experience = await this.experienceRepository.findOneOrThrowError({
      where: filterCondition,
      select: {
        id: true,
        bookingPrice: true,
        minimumPrice: true,
        maximumPrice: true,
        commission: true,
        taxSlab: { id: true, slab: true, value: true },
      },
      relations: { taxSlab: true },
    });
    return this.experienceMapper.mapAsync(
      experience,
      Experience,
      CommissionDto,
    );
  }
  async createSlotOption(experienceId, option: CreateSlotOptionDto, user) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const slotOption = await this.experienceMapper.map(
      option,
      SlotOptionDto,
      ExperienceSlotOption,
    );
    slotOption.experienceId = experienceId;
    slotOption.createdById = user.id;
    const isDuplicate = await this.experienceSlotOptionRepository.findOne({
      select: { id: true },
      where: [
        {
          experienceId,
          startTime: option.startTime,
          endTime: option.endTime,
        },
        { experienceId, name: option.name },
      ],
    });
    if (isDuplicate) {
      throw new BadRequestException('Slot Option already exists');
    }
    let condition = ``;
    if (option.endTime) {
      condition = `slotOptions.startTime = :startTime AND slotOptions.endTime = :endTime`;
    } else {
      condition = `slotOptions.startTime = :startTime AND slotOptions.endTime IS NULL`;
    }
    const existingEligibleSchedule = (
      await this.experienceScheduleRepository.repo
        .createQueryBuilder('schedule')
        .leftJoinAndSelect('schedule.slotOptions', 'slotOptions', condition, {
          startTime: option.startTime,
          endTime: option.endTime,
        })
        .where('schedule.experienceId = :experienceId', { experienceId })
        .andWhere('schedule.startDate >= :startDate', {
          startDate: getToday(),
        })
        .getMany()
    ).filter((s) => s.slotOptions.length === 0);

    const createdOption = await this.experienceSlotOptionRepository.repo
      .createQueryBuilder()
      .insert()
      .into(ExperienceSlotOption)
      .values(slotOption)
      // .orUpdate(['deleted_at', 'is_default', 'quantity', 'updated_at', 'name'],)
      .returning(['id'])
      .execute();
    option.id = createdOption.raw[0].id;

    if (existingEligibleSchedule.length > 0) {
      const priceOptions = await this.experiencePriceOptionRepository.findAll({
        where: { experienceId },
      });
      const slotsToAdd: ExperienceCustomSlot[] = existingEligibleSchedule.map(
        (schedule) => {
          return {
            scheduleId: schedule.id,
            startTime: option.startTime,
            endTime: option.endTime,
            slotOptionId: option.id,
            createdById: user.id,
            quantity: option.quantity,
            status: option.updateExistingSchedule
              ? ScheduleStatus.AVAILABLE
              : ScheduleStatus.NOT_AVAILABLE,
          } as ExperienceCustomSlot;
        },
      );
      await this.experienceCustomSlotRepository.repo
        .createQueryBuilder()
        .insert()
        .into(ExperienceCustomSlot)
        .values(slotsToAdd)
        .orUpdate(
          [
            'start_time',
            'end_time',
            'is_all_day',
            'created_at',
            'updated_at',
            'deleted_at',
            'quantity',
            'booked_quantity',
            'created_by_id',
            'updated_by_id',
            'status',
          ],
          ['slot_option_id', 'schedule_id'],
          {
            skipUpdateIfNoValuesChanged: true,
            upsertType: 'on-duplicate-key-update',
          },
        )
        .returning(['id', 'status'])
        .execute();
      let slotPrices: ExperienceCustomPrice[] = [];
      slotsToAdd.forEach((slot) => {
        priceOptions.forEach((priceOption) => {
          slotPrices.push({
            slotId: slot.id,
            priceOptionId: priceOption.id,
            price: priceOption.price,
            name: priceOption.name,
            createdById: user.id,
          } as ExperienceCustomPrice);
        });
      });

      await this.experienceCustomPriceRepository.repo
        .createQueryBuilder()
        .insert()
        .into(ExperienceCustomPrice)
        .values(slotPrices)
        .orUpdate(
          [
            'created_at',
            'updated_at',
            'deleted_at',
            'price',
            'created_by_id',
            'updated_by_id',
          ],
          ['slot_id', 'price_option_id'],
          {
            skipUpdateIfNoValuesChanged: true,
            upsertType: 'on-duplicate-key-update',
          },
        )
        .returning(['id', 'price'])
        .execute();
    }
    return option;
  }

  async updateSlotOption(
    optionId: string,
    option: SlotOptionDto,
    user: AuthPayload,
  ): Promise<SlotOptionDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const updates: DeepPartial<ExperienceSlotOption> = {
      ...option,
      updatedById: user.id,
    };
    const slotOption =
      await this.experienceSlotOptionRepository.findOneOrThrowError({
        where: {
          id: optionId,
        },
        select: { startTime: true, endTime: true, experienceId: true },
      });

    if (option.startTime || option.endTime) {
      const st = option.startTime ?? slotOption.startTime;
      const et = option.endTime ?? slotOption.endTime;
      if (et < st) {
        throw new BadRequestException(
          'End time must be later than the start time',
        );
      }
    }
    // if (option.isDefault) {
    //   await this.experienceSlotOptionRepository.repo
    //     .createQueryBuilder()
    //     .update(ExperienceSlotOption)
    //     .set({ isDefault: false })
    //     .where('experience_id = :pid', { pid: slotOption.experienceId })
    //     .andWhere('id != :id', { id: optionId })
    //     .andWhere('is_default = true')
    //     .andWhere('deleted_at is NULL')
    //     .execute();
    // }
    const updatedOption = await this.experienceSlotOptionRepository.update(
      optionId,
      updates,
    );

    return this.experienceMapper.mapAsync(
      updates,
      ExperienceSlotOption,
      SlotOptionDto,
    );
  }

  async getSlotOptions(experienceId: string): Promise<SlotOptionDto[]> {
    const options = await this.experienceSlotOptionRepository.findAll({
      where: { experienceId: experienceId },
      order: { updatedAt: 'DESC' },
    });
    return this.experienceMapper.mapArrayAsync(
      options,
      ExperienceSlotOption,
      SlotOptionDto,
    );
  }

  async removeSlotOption(
    id: string,
    user: AuthPayload,
  ): Promise<DeleteResponse> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const option =
      await this.experienceSlotOptionRepository.findOneOrThrowError({
        where: {
          id,
        },
      });
    if (option.isDefault) {
      throw new BadRequestException('Default option cannot be deleted');
    }

    const deletedOption =
      await this.experienceSlotOptionRepository.softRemoveWithAudit(
        { id, createdById: user.id },
        user.id,
      );

    return { deletedId: deletedOption.id };
  }

  async setScheduleType(
    experienceId: string,
    data: AssetScheduleTypeDto,
    user: AuthPayload,
  ): Promise<string> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const hasFutureEvents = await this.experienceScheduleRepository.repo.count({
      where: { experienceId, startDate: MoreThan(new Date()) },
    });

    if (hasFutureEvents > 0) {
      throw new BadRequestException(
        'Cannot change schedule type as future events are planned',
      );
    }
    const result = await this.experienceRepository.update(
      { id: experienceId, companyId: user.active_companyId },
      { ...data, createdById: user.id },
    );
    return result.affected > 0
      ? MESSAGE.UPDATE_SUCCESS
      : MESSAGE.UPDATE_FAILURE;
  }

  async createSchedule(
    experienceId: string,
    data: AssetScheduleDto,
    user: AuthPayload,
  ) {
    //check if the user is approved
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    //check if the start date is future date
    if (data.startDate < getNextDay()) {
      throw new BadRequestException('Start date must be a future date');
    }

    const experience = await this.experienceRepository.findOneOrThrowError({
      where: { id: experienceId },
      relations: { slotOptions: true, priceOptions: true },
      select: {
        id: true,
        isMultiday: true,
        isRecurring: true,
        duration: true,
        companyId: true,
        status: true,
        dateRange: {},
        slotOptions: {
          id: true,
          quantity: true,
          startTime: true,
          endTime: true,
          isDefault: true,
          isAllDay: true,
        },
        priceOptions: {
          id: true,
          price: true,
          name: true,
          isDefault: true,
        },
      },
    });

    //check if the user is the owner of the experience
    if (experience.companyId !== user.active_companyId) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    let schedulesToUpsert: ExperienceSchedule[] = [
      {
        ...(await this.experienceMapper.mapAsync(
          data,
          AssetScheduleDto,
          ExperienceSchedule,
        )),
        createdById: user.id,
        experienceId,
        slotOptions: (
          await this.experienceMapper.mapArrayAsync(
            experience.slotOptions,
            ExperienceSlotOption,
            ExperienceCustomSlot,
          )
        ).map((slot) => {
          slot.createdById = user.id;
          return slot;
        }),
      },
    ];

    //resctricting to create only one schedule for non-recurring experience
    if (!experience.isRecurring) {
      const existingSchedule =
        await this.experienceScheduleRepository.repo.count({
          where: [
            {
              experienceId: experience.id,
              startDate: MoreThanOrEqual(getToday()),
            },
          ],
        });
      if (existingSchedule > 0) {
        throw new BadRequestException('Schedule already exists');
      }
    }

    if (!experience.isMultiday) {
      experience.dateRange.begin = data.startDate;
      experience.dateRange.end = data.endDate ?? data.startDate;
      if (!experience.isRecurring) {
        if (data.endDate.getDate() !== data.startDate.getDate()) {
          throw new BadRequestException('Start day and End day should be same');
        }
        schedulesToUpsert[0].endDate = data.startDate;
      } else {
        if (!data.endDate) {
          throw new BadRequestException('End date is required');
        }

        schedulesToUpsert = await getDatesBetween(
          data.startDate,
          data.endDate,
        ).map((date) => {
          return {
            startDate: date,
            endDate: date,
            status: data.status,
            createdById: user.id,
            experienceId,
          } as ExperienceSchedule;
        });
        schedulesToUpsert.forEach((sch) => {
          sch.slotOptions = this.experienceMapper
            .mapArray(
              experience.slotOptions,
              ExperienceSlotOption,
              ExperienceCustomSlot,
            )
            .map((slot) => {
              slot.scheduleId = sch.id;
              slot.createdById = user.id;
              return slot;
            });
        });
      }
    } else {
      if (
        !experience.dateRange?.begin ||
        experience.dateRange?.begin > data.startDate
      ) {
        experience.dateRange.begin = data.startDate;
      }
      if (
        !experience.dateRange?.end ||
        experience.dateRange?.end < data.endDate
      ) {
        experience.dateRange.end = data.endDate;
      }
      if (!data.endDate) {
        throw new BadRequestException('End date is required');
      }
      if (data.startDate >= data.endDate) {
        throw new BadRequestException(
          'Start date should be less than End date',
        );
      }
      if (
        getDatesBetween(data.startDate, data.endDate).length !=
        experience.duration
      ) {
        throw new BadRequestException(
          `Duration must be ${experience.duration} days`,
        );
      }
    }

    let [ue, us] = await Promise.all([
      this.experienceRepository.saveWithAudit(experience, user.id),
      this.experienceScheduleRepository.repo
        .createQueryBuilder()
        .insert()
        .into(ExperienceSchedule)
        .values(schedulesToUpsert)
        .orUpdate(
          [
            'updated_at',
            'created_at',
            'created_by_id',
            'updated_by_id',
            'deleted_at',
            'status',
          ],
          ['start_date', 'end_date', 'experience_id'],
          {
            upsertType: 'on-duplicate-key-update',
          },
        )
        .returning(['id', 'status'])
        .execute(),
    ]);
    const slotsToUpdate = schedulesToUpsert.flatMap((sch) =>
      sch.slotOptions.map((slot) => ({ ...slot, scheduleId: sch.id })),
    );
    await this.experienceCustomSlotRepository.repo
      .createQueryBuilder()
      .insert()
      .into(ExperienceCustomSlot)
      .values(slotsToUpdate)
      .orUpdate(
        [
          'start_time',
          'end_time',
          'is_all_day',
          'created_at',
          'updated_at',
          'deleted_at',
          'quantity',
          'booked_quantity',
          'created_by_id',
          'updated_by_id',
          'status',
        ],
        ['slot_option_id', 'schedule_id'],
        {
          skipUpdateIfNoValuesChanged: true,
          upsertType: 'on-duplicate-key-update',
        },
      )
      .returning(['id', 'status'])
      .execute();
    let slotPrices: ExperienceCustomPrice[] = [];
    slotsToUpdate.forEach((slot) => {
      experience.priceOptions.forEach((priceOption) => {
        slotPrices.push({
          slotId: slot.id,
          priceOptionId: priceOption.id,
          price: priceOption.price,
          name: priceOption.name,
          createdById: user.id,
        } as ExperienceCustomPrice);
      });
    });

    await this.experienceCustomPriceRepository.repo
      .createQueryBuilder()
      .insert()
      .into(ExperienceCustomPrice)
      .values(slotPrices)
      .orUpdate(
        [
          'created_at',
          'updated_at',
          'deleted_at',
          'price',
          'created_by_id',
          'updated_by_id',
        ],
        ['slot_id', 'price_option_id'],
        {
          skipUpdateIfNoValuesChanged: true,
          upsertType: 'on-duplicate-key-update',
        },
      )
      .returning(['id', 'price'])
      .execute();

    return this.experienceMapper.mapArrayAsync(
      schedulesToUpsert,
      ExperienceSchedule,
      AssetScheduleDto,
    );
  }

  async getSchedule(
    slugOrId: string,
    user: AuthPayload,
  ): Promise<AssetScheduleDto_> {
    const filterCondition = getfilterCondition(
      slugOrId,
    ) as FindOptionsWhere<Experience>;
    if (!user?.active_role || user?.active_role === Role.CUSTOMER) {
      filterCondition.status = ListingStatus.PUBLISHED;
      filterCondition.schedule = { startDate: MoreThanOrEqual(new Date()) };
    }
    const experience = await this.experienceRepository.findOne({
      where: filterCondition,
      relations: {
        schedule: true,
        // priceOptions: true
      },
      select: {
        id: true,
        companyId: true,
        isMultiday: true,
        isRecurring: true,
        duration: true,
        dateRange: {},
        schedule: { startDate: true, endDate: true, status: true, id: true },
      },
      order: { schedule: { startDate: 'ASC' } },
    });
    return await this.experienceMapper.mapAsync(
      experience,
      Experience,
      AssetScheduleDto_,
    );
  }

  async getScheduleById(
    scheduleId: string,
    user: AuthPayload,
  ): Promise<AssetScheduleDto> {
    const queryBuilder = this.experienceScheduleRepository.repo
      .createQueryBuilder('schedule')
      .select('schedule.id')
      .addSelect('schedule.experienceId')
      .addSelect('schedule.startDate')
      .addSelect('schedule.endDate')
      .addSelect('schedule.status')
      .addSelect('slotOptions.id')
      .addSelect('slotOptions.startTime')
      .addSelect('slotOptions.endTime')
      .addSelect('slotOptions.quantity')
      .addSelect('slotOptions.bookedQuantity')
      .addSelect('slotOptions.status')
      .addSelect('slotOptions.isAllDay')
      .addSelect('slotOption.name')
      .addSelect('slotOption.isDefault')
      .leftJoin('schedule.slotOptions', 'slotOptions')
      .leftJoin('slotOptions.slotOption', 'slotOption')

      .where('schedule.id=:id', { id: scheduleId })
      .orderBy('slotOptions.startTime', 'ASC');

    // only if user exists
    if (user?.id) {
      queryBuilder.leftJoinAndSelect(
        'slotOptions.waitlist',
        'waitlist',
        'waitlist.userId=:userId',
        { userId: user.id },
      );
    }

    const schedule = await queryBuilder.getOne();

    if (!user?.active_role || user?.active_role === Role.CUSTOMER) {
      if (
        schedule.slotOptions.filter(
          (slot) => slot.status === ScheduleStatus.AVAILABLE && !slot.isAllDay,
        ).length > 0
      ) {
        schedule.slotOptions = schedule.slotOptions.filter(
          (slot) => !slot.isAllDay && slot.status === ScheduleStatus.AVAILABLE,
        );
      } else {
        schedule.slotOptions = schedule.slotOptions.filter(
          (slot) => slot.isAllDay && slot.status === ScheduleStatus.AVAILABLE,
        );
      }

      schedule.slotOptions = schedule.slotOptions.filter((slot) => {
        const startDateTime = new Date(
          `${schedule.startDate} ${slot.startTime}`,
        );
        return startDateTime > getNow() || slot.isAllDay;
      });
    }

    return await this.experienceMapper.mapAsync(
      schedule,
      ExperienceSchedule,
      AssetScheduleDto,
    );
  }

  async getScheduledSlotById(
    id: string,
    user: AuthPayload,
  ): Promise<ScheduledSlotDto> {
    const slot = await this.experienceCustomSlotRepository.findOneOrThrowError({
      where: { id },
      relations: { priceOptions: { priceOption: true } },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        status: true,
        quantity: true,
        bookedQuantity: true,
        priceOptions: {
          id: true,
          priceOptionId: true,
          price: true,
          name: true,
          isActive: true,
          description: true,
          priceOption: { name: true, description: true, isDefault: true },
        },
      },
      order: { priceOptions: { price: 'DESC' } },
    });

    if (!user?.active_role || user?.active_role === Role.CUSTOMER) {
      slot.priceOptions = slot.priceOptions.filter(
        (priceOption) => priceOption.isActive,
      );
    }

    return await this.experienceMapper.mapAsync(
      slot,
      ExperienceCustomSlot,
      ScheduledSlotDto,
    );
  }

  async updateScheduledSlot(
    id: string,
    data: ScheduledSlotDto,
    user: AuthPayload,
  ): Promise<ScheduledSlotDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const existingSlot =
      await this.experienceCustomSlotRepository.findOneOrThrowError({
        where: { id },
        select: {
          id: true,
          startTime: true,
          endTime: true,
          quantity: true,
          bookedQuantity: true,
          schedule: {
            id: true,
            experience: { id: true, minimumPrice: true, maximumPrice: true },
          },
        },
        relations: { schedule: { experience: true }, priceOptions: true },
      });

    // Check Validations
    if (data.startTime || data.endTime) {
      const st = data.startTime ?? existingSlot.startTime;
      const et = data.endTime ?? existingSlot.endTime;
      if (
        existingSlot.bookedQuantity > 0 &&
        (st !== existingSlot.startTime || et !== existingSlot.endTime)
      ) {
        throw new BadRequestException(
          'Cannot update slot timings with existing bookings',
        );
      }
      if (et < st) {
        throw new BadRequestException(
          'End time must be later than the start time',
        );
      }
    }
    if (data.quantity < existingSlot.bookedQuantity) {
      throw new BadRequestException(
        'Slot Quantity cannot be less than the booked quantity',
      );
    }

    const slot = await this.experienceMapper.mapAsync(
      data,
      ScheduledSlotDto,
      ExperienceCustomSlot,
    );

    slot.id = id;
    slot.updatedById = user.id;
    slot.priceOptions = undefined;

    if (data.priceOptions) {
      const priceOptionsToUpdate = await this.experienceMapper.mapArray(
        data.priceOptions,
        CustomPriceDto,
        ExperienceCustomPrice,
      );
      const activePriceOptionsCount = existingSlot.priceOptions.filter((po) => {
        return !priceOptionsToUpdate.find((p) => po.id == p.id) && po.isActive;
      }).length;
      const activePriceOptionsUpdateCount = priceOptionsToUpdate.filter(
        (p) => p.isActive,
      ).length;

      if (activePriceOptionsUpdateCount + activePriceOptionsCount === 0) {
        throw new BadRequestException(
          'Atleast one price option should be active',
        );
      }

      priceOptionsToUpdate.forEach((priceOption) => {
        if (
          priceOption.price > existingSlot.schedule.experience.maximumPrice ||
          priceOption.price < existingSlot.schedule.experience.minimumPrice
        ) {
          throw new BadRequestException(
            `Price should be between ${existingSlot.schedule.experience.minimumPrice} and ${existingSlot.schedule.experience.maximumPrice}`,
          );
        }
        if (priceOption.id) {
          priceOption.updatedById = user.id;
        } else {
          priceOption.createdById = user.id;
        }
        priceOption.slotId = id;
      });
      await this.experienceCustomPriceRepository.saveMultipleWithAudit(
        priceOptionsToUpdate,
        user.id,
      );
    }

    // Check if we need to send waitlist Emails
    let slotIdsToSendEmail: string[] = [];
    if (
      data.quantity &&
      existingSlot.bookedQuantity === existingSlot.quantity
    ) {
      slotIdsToSendEmail.push(id);
    }

    const result = await this.experienceCustomSlotRepository.repo.update(
      { id },
      slot,
    );

    // Send Emails to Waitlisted Slots
    if (slotIdsToSendEmail.length > 0) {
      await this.waitlistService.sendEmailToAllWaitlistedSlots(
        slotIdsToSendEmail,
        AssetType.EXPERIENCE,
      );
    }

    return data;
  }

  async updateSchedule(
    id: string,
    data: AssetScheduleDto,
    user: AuthPayload,
  ): Promise<AssetScheduleDto[] | string> {
    let result: ExperienceSchedule;
    let experience: Experience;
    let scheduledToUpdate: ExperienceSchedule[];

    //check if start date is future date
    if (data.startDate && data.startDate < getNextDay()) {
      throw new BadRequestException('Start date must be a future date');
    }

    const update = await this.experienceMapper.mapAsync(
      data,
      AssetScheduleDto,
      ExperienceSchedule,
    );
    update.id = id;
    update.updatedById = user.id;
    let [startDate, endDate] = [update.startDate, update.endDate];
    let exstingStartDate, exstingEndDate;
    if (update.startDate || update.endDate) {
      result = await this.experienceScheduleRepository.findOneOrThrowError({
        where: { id },
        relations: { experience: { slotOptions: true, priceOptions: true } },
        select: {
          id: true,
          experienceId: true,
          startDate: true,
          endDate: true,
          experience: {
            id: true,
            dateRange: {},
            isMultiday: true,
            isRecurring: true,
            slotOptions: {
              id: true,
              quantity: true,
              startTime: true,
              endTime: true,
              isAllDay: true,
              isDefault: true,
            },
            priceOptions: {
              id: true,
              price: true,
              name: true,
              isDefault: true,
            },
          },
        },
      });
      [exstingStartDate, exstingEndDate] = [
        new Date(result.experience.dateRange.begin),
        new Date(result.experience.dateRange.end),
      ];

      experience = result.experience;
      if (experience.isMultiday) {
        startDate = startDate ?? result.startDate;
        endDate = endDate ?? result.endDate;
        experience.dateRange.begin =
          experience.dateRange.begin > startDate
            ? startDate
            : experience.dateRange.begin;
        experience.dateRange.end =
          experience.dateRange.end < endDate
            ? endDate
            : experience.dateRange.end;
      } else {
        experience.dateRange.begin = startDate =
          startDate ??
          (experience.isRecurring ? experience.dateRange.begin : endDate);
        experience.dateRange.end = endDate =
          endDate ??
          (experience.isRecurring ? experience.dateRange.end : startDate);
      }
      if (startDate > endDate) {
        throw new BadRequestException(
          'Start date mustbe greater than end date',
        );
      }
    }

    //TODO: REFRactor the update code
    if (experience && !experience.isMultiday && experience.isRecurring) {
      const scheduleToDelete = await this.experienceScheduleRepository.findAll({
        where: [
          {
            experienceId: experience.id,
            startDate: And(LessThan(startDate), MoreThan(new Date())),
          },
          {
            experienceId: experience.id,
            startDate: MoreThan(endDate),
          },
        ],
        relationLoadStrategy: 'query',
        relations: { slotOptions: { priceOptions: true } },
        select: {
          id: true,
          slotOptions: { id: true, priceOptions: { id: true } },
        },
      });
      if (scheduleToDelete?.length > 0) {
        const confirmedBookingSchedule =
          await this.bookingSerivice.getConfirmedBookings(
            scheduleToDelete.map((s) => s.id),
            AssetType.EXPERIENCE,
          );
        console.log(confirmedBookingSchedule);
        if (confirmedBookingSchedule.length > 0) {
          const confirmedBookings = await (
            confirmedBookingSchedule as BookingExperienceSchedule[]
          ).reduce<any>((acc, s) => {
            acc[s.schedule.id] = acc[s.schedule.id] || {
              scheduleId: s.schedule.id,
              startDate: s.schedule.startDate,
              endDate: s.schedule.endDate,
              bookings: [],
            };
            acc[s.schedule.id].bookings.push({
              bookingNumber: s.booking.bookingNumber,
              bookingId: s.booking.id,
            });
            return acc;
          }, Object.create(null));
          throw new BadRequestException({
            message: 'Cannot delete schedule as it has confirmed bookings',
            confilcts: Object.values(confirmedBookings),
          });
        }
        await this.experienceScheduleRepository.softRemoveList(
          scheduleToDelete,
        );
      }

      // ** new add only updates **

      // scheduledToUpdate = await getDatesBetween(startDate, endDate).map(
      //   (date) => {
      //     return {
      //       startDate: date,
      //       endDate: date,
      //       status: data.status ?? ScheduleStatus.AVAILABLE,
      //       createdById: user.id,
      //       experienceId: result.experienceId,
      //     } as ExperienceSchedule;
      //   },
      // );
      let addRange: Date[] = [];
      if (startDate > exstingEndDate || endDate < exstingStartDate) {
        addRange.push(...getDatesBetween(startDate, endDate));
      }
      if (startDate < exstingStartDate) {
        const eDate = new Date(exstingStartDate);
        const enDate = new Date(eDate.setDate(eDate.getDate() - 1));
        addRange.push(...getDatesBetween(startDate, enDate));
      }
      if (endDate > exstingEndDate) {
        const sDate = new Date(exstingEndDate);
        const stDate = new Date(sDate.setDate(sDate.getDate() + 1));
        addRange.push(...getDatesBetween(stDate, endDate));
      }
      scheduledToUpdate = await addRange.map((date) => {
        return {
          startDate: date,
          endDate: date,
          status: data.status ?? ScheduleStatus.AVAILABLE,
          createdById: user.id,
          experienceId: result.experienceId,
        } as ExperienceSchedule;
      });
      // ** new add only updates end **

      scheduledToUpdate.forEach((sch) => {
        sch.slotOptions = this.experienceMapper
          .mapArray(
            result.experience.slotOptions,
            ExperienceSlotOption,
            ExperienceCustomSlot,
          )
          .map((slot) => {
            slot.createdById = user.id;
            slot.scheduleId = sch.id;
            return slot;
          });
      });
      const queryBuilder =
        this.experienceScheduleRepository.repo.createQueryBuilder();
      const insertResult = await queryBuilder
        .insert()
        .into(ExperienceSchedule)
        .values(scheduledToUpdate)
        .orUpdate(
          ['updated_at', 'deleted_at'],
          ['start_date', 'end_date', 'experience_id'],
          {
            skipUpdateIfNoValuesChanged: true,
            upsertType: 'on-duplicate-key-update',
          },
        )
        .returning(['id', 'status'])
        .execute();
      const slotsToUpdate = scheduledToUpdate.flatMap((sch) =>
        sch.slotOptions.map((slot) => ({ ...slot, scheduleId: sch.id })),
      );
      const slotQueryBuilder =
        this.experienceCustomSlotRepository.repo.createQueryBuilder();
      const updatedSlots = await slotQueryBuilder
        .insert()
        .into(ExperienceCustomSlot)
        .values(slotsToUpdate)
        .orUpdate(
          [
            'start_time',
            'end_time',
            'is_all_day',
            'created_at',
            'updated_at',
            'deleted_at',
            'quantity',
            'booked_quantity',
            'created_by_id',
            'updated_by_id',
            'status',
          ],
          ['slot_option_id', 'schedule_id'],
          {
            skipUpdateIfNoValuesChanged: true,
            upsertType: 'on-duplicate-key-update',
          },
        )
        .returning(['id', 'status'])
        .execute();

      let slotPrices: ExperienceCustomPrice[] = [];
      slotsToUpdate.forEach((slot) => {
        result.experience.priceOptions.forEach((priceOption) => {
          slotPrices.push({
            slotId: slot.id,
            priceOptionId: priceOption.id,
            price: priceOption.price,
            createdById: user.id,
          } as ExperienceCustomPrice);
        });
      });
      await this.experienceCustomPriceRepository.repo
        .createQueryBuilder()
        .insert()
        .into(ExperienceCustomPrice)
        .values(slotPrices)
        .orUpdate(
          [
            'created_at',
            'updated_at',
            'deleted_at',
            'price',
            'created_by_id',
            'updated_by_id',
          ],
          ['slot_id', 'price_option_id'],
          {
            skipUpdateIfNoValuesChanged: true,
            upsertType: 'on-duplicate-key-update',
          },
        )
        .returning(['id', 'price'])
        .execute();
    } else {
      if (experience) {
        const existingSchedule =
          await this.experienceScheduleRepository.repo.count({
            where: [
              {
                experienceId: experience.id,
                startDate: And(
                  LessThan(startDate),
                  MoreThanOrEqual(getToday()),
                ),
              },
              {
                experienceId: experience.id,
                startDate: MoreThan(endDate),
              },
            ],
          });
        if (existingSchedule > 0) {
          throw new BadRequestException(
            'An Active Schedule already exists. Please reset it before creating a new one',
          );
        }
        update.startDate = startDate;
        update.endDate = endDate;
      }
      scheduledToUpdate = [
        await this.experienceScheduleRepository.saveWithAudit(update, user.id),
      ];
    }
    if (experience) {
      await this.experienceRepository.update(
        { id: experience.id },
        { dateRange: experience.dateRange, updatedById: user.id },
      );
    }
    if (scheduledToUpdate.length === 0) return MESSAGE.UPDATE_SUCCESS;
    return await this.experienceMapper.mapArrayAsync(
      scheduledToUpdate,
      ExperienceSchedule,
      AssetScheduleDto,
    );
  }
  async removeSchedule(id: string, user: AuthPayload) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const confirmedBookingSchedule =
      await this.bookingSerivice.getConfirmedBookings(
        [id],
        AssetType.EXPERIENCE,
      );
    if (confirmedBookingSchedule.length > 0) {
      const confirmedBookings = await (
        confirmedBookingSchedule as BookingExperienceSchedule[]
      ).reduce<any>((acc, s) => {
        acc[s.schedule.id] = acc[s.schedule.id] || {
          scheduleId: s.schedule.id,
          startDate: s.schedule.startDate,
          endDate: s.schedule.endDate,
          bookings: [],
        };
        acc[s.schedule.id].bookings.push({
          bookingNumber: s.booking.bookingNumber,
          bookingId: s.booking.id,
        });
        return acc;
      }, Object.create(null));
      throw new BadRequestException({
        message: 'Cannot delete schedule as it has confirmed bookings',
        confilcts: Object.values(confirmedBookings),
      });
    }
    const schedule =
      await this.experienceScheduleRepository.findOneOrThrowError({
        where: {
          id,
        },
        relationLoadStrategy: 'query',
        relations: { slotOptions: { priceOptions: true }, experience: true },
        select: {
          id: true,
          experienceId: true,
          experience: { id: true, isMultiday: true, isRecurring: true },
          slotOptions: { id: true, priceOptions: { id: true } },
        },
      });

    const deletedSchedule =
      await this.experienceScheduleRepository.softRemoveWithAudit(
        schedule,
        user.id,
      );

    //Update experience date range
    let experienceUpdate: DeepPartial<Experience>;
    if (!schedule.experience.isRecurring) {
      experienceUpdate = {
        dateRange: null,
        updatedById: user.id,
      };
    } else {
      const remainingSchedules =
        await this.experienceScheduleRepository.findAll({
          where: {
            experienceId: schedule.experienceId,
            startDate: MoreThanOrEqual(getToday()),
          },
          order: { startDate: 'ASC' },
        });
      if (remainingSchedules.length === 0) {
        experienceUpdate = {
          dateRange: null,
          updatedById: user.id,
        };
      } else {
        const dateRange = new Range<Date>(
          remainingSchedules[0].startDate,
          remainingSchedules[remainingSchedules.length - 1].endDate,
        );
        experienceUpdate = {
          dateRange: dateRange,
          updatedById: user.id,
        };
      }
    }
    await this.experienceRepository.update(
      { id: schedule.experienceId },
      experienceUpdate,
    );

    return { deletedId: deletedSchedule.id };
  }

  async setAutoDraftOnUpdate(
    idOrSlug: string,
    user: AuthPayload,
    remarks: string,
  ): Promise<Experience> {
    const experience = await this.experienceRepository.findOne({
      where: getfilterCondition(idOrSlug),
      select: { id: true, isApproved: true, status: true },
    });

    if (
      experience.isApproved ||
      experience.status === ListingStatus.REVIEW_REQUESTED ||
      experience.status === ListingStatus.PENDING ||
      experience.status === ListingStatus.UNLISTED
    ) {
      await this.experienceRepository.update(experience.id, {
        isApproved: false,
        status: ListingStatus.DRAFT,
        updatedById: user.id,
      });
      await this.experienceStatusHistoryRepository.save({
        experienceId: experience.id,
        status: ListingStatus.DRAFT,
        createdById: user.id,
        remarks,
      });
    }
    return experience;
  }

  async expirePastExperiences(data: SecretAuthDto) {
    if (data.appSecret !== this.appConfigService.secret) {
      throw new UnauthorizedException('Invalid request');
    }
    const process = await this.schedulerService.create(
      new SchedularProcess(
        SchedularProcessType.EXPIRE_UNSCHEDULED_ASSETS,
        'Updating Expired Experiences',
      ),
    );
    console.log(
      'Updating Expired Experiences - Process No:',
      process.processNumber,
    );
    const currentDate = getToday();
    let result;
    try {
      const expiredExperiences = (
        await this.experienceRepository.repo
          .createQueryBuilder('experience')
          .addCommonTableExpression(
            `select t.id as experience_id,
            case 
              WHEN sl.schedule_id IS NOT null then(s.start_date + sl.start_time)
              WHEN UPPER(t.date_range) IS NOT NULL THEN UPPER(t.date_range)
              ELSE '0001-01-01'
            END as dt 
          from experiences t  left join experience_schedule s on t.id = s.experience_id AND s.deleted_at is NULL
          left join experience_custom_slots sl on s.id = sl.schedule_id AND sl.deleted_at is NULL`,
            'slot_max',
          )
          .select('experience.id')
          .innerJoin('slot_max', 'sm', 'experience.id = sm.experience_id')
          .where('experience.status = :status', {
            status: ListingStatus.PUBLISHED,
          })
          .groupBy('experience.id')
          .having('MAX(sm.dt) < :currentDate', { currentDate })
          .getMany()
      ).map((exp) => exp.id);
      result = await this.experienceRepository.update(
        { id: In(expiredExperiences) },
        { status: ListingStatus.EXPIRED, dateRange: null },
      );
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.COMPLETED,
        processDetails: JSON.stringify(result),
      });
    } catch (e) {
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.FAILED,
        error: e.message,
        errorDetails: e.stack,
      });
    }

    return result.affected;
  }

  async clearSchedule(experienceId: string, user: AuthPayload) {
    const futureSchedules = await this.experienceScheduleRepository.findAll({
      where: { experienceId, startDate: MoreThanOrEqual(getToday()) },
      relations: { slotOptions: { priceOptions: true } },
    });

    const confirmedBookingSchedule =
      await this.bookingSerivice.getConfirmedBookings(
        futureSchedules.map((s) => s.id),
        AssetType.EXPERIENCE,
      );
    if (confirmedBookingSchedule.length > 0) {
      const confirmedBookings = await (
        confirmedBookingSchedule as BookingExperienceSchedule[]
      ).reduce<any>((acc, s) => {
        acc[s.schedule.id] = acc[s.schedule.id] || {
          scheduleId: s.schedule.id,
          startDate: s.schedule.startDate,
          endDate: s.schedule.endDate,
          bookings: [],
        };
        acc[s.schedule.id].bookings.push({
          bookingNumber: s.booking.bookingNumber,
          bookingId: s.booking.id,
        });
        return acc;
      }, Object.create(null));
      throw new BadRequestException({
        message: 'Cannot delete schedule as it has confirmed bookings',
        confilcts: Object.values(confirmedBookings),
      });
    } else {
      await this.experienceRepository.update(
        { id: experienceId },
        {
          dateRange: null,
          status: ListingStatus.UNLISTED,
          updatedById: user.id,
        },
      );
      await this.experienceScheduleRepository.softRemoveList(futureSchedules);
      await this.experienceStatusHistoryRepository.save({
        experienceId,
        status: ListingStatus.UNLISTED,
        createdById: user.id,
        remarks: 'Schedule Reset',
      });
      return {
        deletedIds: futureSchedules.map((s) => s.id),
        message_: 'Schedule Reset Successfully, Experience is Unlisted',
      };
    }
  }
}
