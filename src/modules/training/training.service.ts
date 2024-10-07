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
  IsNull,
  LessThan,
  MoreThan,
  MoreThanOrEqual,
  Not,
} from 'typeorm';
import {
  BookingTrainingSchedule,
  Category,
  Company,
  SchedularProcess,
  TrainingCustomPrice,
  TrainingPriceOption,
  TrainingRatingAttribute,
  TrainingReview,
  TrainingReviewRating,
  TrainingSchedule,
  TrainingSlotOption,
} from '../entities';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Mapper } from '@automapper/core';
import { TrainingServiceInterface } from './interfaces/training.service.interface';
import { TrainingImagesRepository } from 'src/repositories/training-images.repository';
import { TrainingInfoSectionsRepository } from 'src/repositories/training-info-sections.repository';
import { ViewTrainingDetailsDto } from './dtos/view-training-details.dto';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { Training } from './entities/training.entity';
import { CreateTrainingDto } from './dtos/create-training.dto';
import { TrainingImage } from './entities/training-image.entity';
import { TrainingInfoSection } from './entities/training-info-section.entity';
import { Location } from 'src/common/dtos/location.dto';
import {
  DEFAULTS,
  MESSAGE,
  PAGINATION,
  SCHEMA_VALIDATIONS,
} from 'src/common/constants';
import { AssetActionType } from 'src/common/types/asset-action.type';
import { TrainingDoc } from './entities/training-doc.entity';
import { TrainingDocsRepository } from 'src/repositories/training-doc.repository';
import { TrainingRepository } from 'src/repositories/training.repository';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { AssetSortType } from 'src/common/types/asset-sort.type';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { TrainingLocationsRepository } from 'src/repositories/training-locations.repository';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import { TrainingWishlistRepository } from 'src/repositories/training-wishlist.repository';
import { TrainingRatingAttributeRepository } from 'src/repositories/training-rating-attribute.repository';
import { TrainingReviewRepository } from 'src/repositories/training-review.repository';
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
import { AuthPayload } from 'src/authentication/dto/auth-data';
import {
  ListingStatus,
  isStatusAllowedForRole,
  isStatusAllowedForUpdate,
} from 'src/common/types/listing-status';
import { FRONTEND_URL } from 'src/config/app/application.config';
import { TrainingPriceOptionRepository } from 'src/repositories/training-price-options.repository';
import {
  CommissionDto,
  PriceOptionDto,
} from 'src/common/dtos/price-option.dto';
import { Role } from 'src/common/types/role';
import { PriceOption } from 'src/common/entities/price-option.entity';
import { AssetSharingDetailsDto } from 'src/common/dtos/asset-sharing-details.dto';
import { TrainingReferralRepository } from 'src/repositories/training-referral.repository';
import { TrainingReferral } from './entities/training-referral.entity';
import { ReferralSourceType } from 'src/common/types/referral-source.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { AssetAverageRatingDto } from 'src/common/dtos/asset-average-rating.dto';
import { SlotOptionDto } from 'src/common/dtos/slot-option.dto';
import { TrainingSlotOptionRepository } from 'src/repositories/training-slot-options.repository';
import { AssetScheduleTypeDto } from 'src/common/dtos/asset-schedule-type.dto';
import {
  AssetScheduleDto,
  AssetScheduleDto_,
} from 'src/common/dtos/asset-schedule.dto';
import { TrainingScheduleRepository } from 'src/repositories/training-schedule.repository';
import { TrainingCustomSlot } from './entities/training-custom-slot.entity';
import { EmailHelper } from 'src/mails/email.helper';
import { ScheduledSlotDto } from 'src/common/dtos/scheduled-slot.dto';
import { TrainingCustomSlotRepository } from 'src/repositories/training-custom-slot.repository';
import { ScheduleStatus } from 'src/common/types/schedule-status';
import { UserService } from '../user/users.service';
import { checkRequired, isCompanyApproved } from 'src/common/utility';
import {
  BookingRepository,
  TrainingCustomPriceRepository,
} from 'src/repositories';
import { AssetType } from 'src/common/types/asset.type';
import { AssetRefundRemarksDto } from 'src/common/dtos/asset-refund-remarks.dto';
import {
  AssetRefundPolicyDto,
  AssetRefundPolicyDto_,
} from 'src/common/dtos/asset-refund-policy.dto';
import { TrainingRefundPolicy } from './entities/training-refund-policy.entity';
import { TrainingRefundPolicyRepository } from 'src/repositories/training-refund-policy.repository';
import { TrainingStatusHistoryRepository } from 'src/repositories/training-status-history.repository';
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
export class TrainingService implements TrainingServiceInterface {
  //FIXME: Change the inject Reposotory types to Abstract or Interface(in which case methods from abstract have to be
  //pulled up to Interface as well.)
  constructor(
    private readonly appConfigService: AppConfigService,
    //@Inject('TrainingRepositoryInterface')
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    @Inject('WaitlistServiceInterface')
    private readonly waitlistService: WaitlistServiceInterface,
    public readonly trainingRepository: TrainingRepository,
    private readonly trainingImagesRepository: TrainingImagesRepository,
    private readonly trainingInfoSectionsRepository: TrainingInfoSectionsRepository,
    private readonly trainingDocumentsRepository: TrainingDocsRepository,
    private readonly trainingLocationRepository: TrainingLocationsRepository,
    private readonly trainingWishlistRepository: TrainingWishlistRepository,
    private readonly trainingReviewRepository: TrainingReviewRepository,
    private readonly trainingRatingAttributeRepository: TrainingRatingAttributeRepository,
    private readonly trainingPriceOptionRepository: TrainingPriceOptionRepository,
    private readonly trainingSlotOptionRepository: TrainingSlotOptionRepository,
    private readonly trainingReferralRepository: TrainingReferralRepository,
    private readonly trainingScheduleRepository: TrainingScheduleRepository,
    private readonly trainingCustomSlotRepository: TrainingCustomSlotRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly trainingRefundPolicyRepository: TrainingRefundPolicyRepository,
    private readonly trainingStatusHistoryRepository: TrainingStatusHistoryRepository,
    private readonly trainingCustomPriceRepository: TrainingCustomPriceRepository,
    @InjectMapper() private readonly trainingMapper: Mapper,
    @Inject('BookingServiceInterface')
    private readonly bookingSerivice: BookingServiceInterface,
    @Inject('SchedularServiceInterface')
    private readonly schedulerService: SchedularServiceInterface,
  ) {}
  async updateTraining(
    idOrSlug: string,
    data: CreateTrainingDto,
    user: AuthPayload,
  ): Promise<CreateTrainingDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const training = await this.trainingMapper.mapAsync(
      data,
      CreateTrainingDto,
      Training,
    );
    // Check if the training with same name already exists
    if (data.name) {
      const existingTraining = await this.trainingRepository.findOne({
        where: {
          slug: training.slug,
        },
      });
      if (existingTraining) {
        throw new BadRequestException(
          'Training with similar name already exists',
        );
      }
    }
    const existingTraining = await this.trainingRepository.findOneOrThrowError({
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
      const existingImageCount = existingTraining.images.length;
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

      let trainingImagesToUpsert = await this.trainingMapper.mapArrayAsync(
        upsertList,
        CreateImageDto,
        TrainingImage,
      );
      trainingImagesToUpsert = trainingImagesToUpsert.map((image) => ({
        ...image,
        trainingId: existingTraining.id,
      }));

      let trainingImagesToDelete = await this.trainingMapper.mapArrayAsync(
        deleteList,
        CreateImageDto,
        TrainingImage,
      );
      const [deletedImages, updatedImages] = await Promise.all([
        this.trainingImagesRepository.softRemoveList(trainingImagesToDelete),
        this.trainingImagesRepository.saveMultipleWithAudit(
          trainingImagesToUpsert,
          user.id,
        ),
      ]);
    }
    const {
      companyId,
      images: trainingImages,
      primaryLocation,
      ...updates
    }: DeepPartial<Training> = Object.keys(training).reduce((result, key) => {
      if (training[key] || data[key]) {
        result[key] = training[key];
      }
      return result;
    }, {});
    const nonEditableStatus = [
      ListingStatus.APPROVED,
      ListingStatus.REVIEW_REQUESTED,
      ListingStatus.PENDING,
      ListingStatus.UNLISTED,
    ];
    if (
      existingTraining.isApproved ||
      nonEditableStatus.includes(existingTraining.status)
    ) {
      updates.isApproved = false;
      updates.status = ListingStatus.DRAFT;
      await this.trainingStatusHistoryRepository.save({
        trainingId: existingTraining.id,
        status: ListingStatus.DRAFT,
        createdById: user.id,
        remarks: 'Training updated',
      });
    }
    if (primaryLocation) {
      await this.trainingLocationRepository.update(
        { trainingId: existingTraining.id },
        primaryLocation,
      );
    }
    const resp = await this.trainingRepository.update(existingTraining.id, {
      ...updates,
      updatedById: user.id,
    });
    return this.trainingMapper.mapAsync(updates, Training, CreateTrainingDto);
  }

  //TODO:Revisit this - the location dto is different from trainingImages, docs, infosections
  //as it is saved in column. this has caused some inconsistency in how frontend needs to construct
  // the request dtos.
  async updateTrainingLocationsList(
    idOrSlug,
    data: Location[],
    user: AuthPayload,
  ): Promise<Location[]> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const training = await this.trainingRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
      select: { id: true, isApproved: true, status: true },
    });
    const updates: DeepPartial<Training> = {
      locationList: data,
      updatedById: user.id,
    };

    if (
      training.isApproved ||
      training.status === ListingStatus.REVIEW_REQUESTED ||
      training.status === ListingStatus.PENDING ||
      training.status === ListingStatus.UNLISTED
    ) {
      updates.status = ListingStatus.DRAFT;
      updates.isApproved = false;
      await this.trainingStatusHistoryRepository.save({
        trainingId: training.id,
        status: ListingStatus.DRAFT,
        createdById: user.id,
      });
    }

    await this.trainingRepository.update(training.id, updates);

    return data;
  }

  async upsertTrainingDocs(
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

    const training = await this.setAutoDraftOnUpdate(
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

    const existingDocCount = await this.trainingDocumentsRepository.repo.count({
      where: { trainingId: training.id },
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

    let trainingDocsToUpsert = await this.trainingMapper.mapArrayAsync(
      upsertList,
      AssetDocDto,
      TrainingDoc,
    );

    trainingDocsToUpsert = trainingDocsToUpsert.map((doc) => ({
      ...doc,
      trainingId: training.id,
    }));

    const trainingDocsToDelete = await this.trainingMapper.mapArrayAsync(
      deleteList,
      AssetDocDto,
      TrainingDoc,
    );

    await Promise.all([
      this.trainingDocumentsRepository.softRemoveList(trainingDocsToDelete),
      this.trainingDocumentsRepository.saveMultipleWithAudit(
        trainingDocsToUpsert,
        user.id,
      ),
    ]);

    const latestTrainingDocs = await this.trainingDocumentsRepository.findAll({
      where: {
        trainingId: training.id,
      },
    });

    return this.trainingMapper.mapArrayAsync(
      latestTrainingDocs,
      TrainingDoc,
      AssetDocDto,
    );
  }

  async upsertTrainingInfoSections(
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
    const training = await this.setAutoDraftOnUpdate(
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
      await this.trainingInfoSectionsRepository.repo.count({
        where: { trainingId: training.id },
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

    let trainingInfoSectionsToUpsert = await this.trainingMapper.mapArrayAsync(
      upsertList,
      AssetInfoSectionDto,
      TrainingInfoSection,
    );

    trainingInfoSectionsToUpsert = trainingInfoSectionsToUpsert.map(
      (section) => ({
        ...section,
        trainingId: training.id,
      }),
    );
    const trainingInfoSectionsToDelete =
      await this.trainingMapper.mapArrayAsync(
        deleteList,
        AssetInfoSectionDto,
        TrainingInfoSection,
      );

    await Promise.all([
      this.trainingInfoSectionsRepository.softRemoveList(
        trainingInfoSectionsToDelete,
      ),
      this.trainingInfoSectionsRepository.saveMultipleWithAudit(
        trainingInfoSectionsToUpsert,
        user.id,
      ),
    ]);

    const latestTrainingInfoSections =
      await this.trainingInfoSectionsRepository.findAll({
        where: {
          trainingId: training.id,
        },
      });

    return this.trainingMapper.mapArrayAsync(
      latestTrainingInfoSections,
      TrainingInfoSection,
      AssetInfoSectionDto,
    );
  }

  async findTrainingBySlug(
    slug: string,
    user: AuthPayload,
  ): Promise<ViewTrainingDetailsDto> {
    const filterCondition = getfilterCondition(slug);
    if (!user?.active_role || user?.active_role === Role.CUSTOMER) {
      filterCondition.status = [ListingStatus.PUBLISHED, ListingStatus.EXPIRED];
    }
    const builder = this.trainingRepository.advanceFilterBuilder({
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
          'wishlist.trainingId=al.id AND wishlist.userId =:userId',
          { userId: user.id },
        )
        .leftJoinAndSelect(
          'al.trainingReferrals',
          'referral',
          'referral.email=:email',
          { email: user.email },
        );
    }

    const training = await builder.getOne();
    if (!training) {
      throw new BadRequestException('Training Not Found');
    }

    return this.trainingMapper.mapAsync(
      training,
      Training,
      ViewTrainingDetailsDto,
    );
  }

  // TODO - to do this in transaction scope - Atomically.
  public async addTraining(
    data: CreateTrainingDto,
    user: AuthPayload,
  ): Promise<ViewTrainingDetailsDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const training = this.trainingMapper.map(data, CreateTrainingDto, Training);
    // Check if the training with same name already exists
    const trainingExists = await this.trainingRepository.findOne({
      where: { slug: training.slug },
    });
    if (trainingExists) {
      throw new BadRequestException(
        'Training with similar name already exists',
      );
    }

    training.companyId = user.active_companyId;
    training.isRefundable = true;
    // try/catch???
    if (data.images && data.images.length > 0) {
      const trainingImages = data.images.map((img) => {
        const trainingImg = this.trainingMapper.map(
          img,
          CreateImageDto,
          TrainingImage,
        );
        return trainingImg;
      });

      training.images =
        await this.trainingImagesRepository.createMultipleWithAudit(
          trainingImages,
          user.id,
        );
    } else {
      // throw error for required images - this should be validated by Joi already
      // before it gets here.
    }
    if (training.primaryLocation) {
      training.primaryLocation.createdById = user.id;
    }
    training.priceOptions = [
      {
        name: DEFAULTS.PRICE_OPTION_NAME,
        description: DEFAULTS.PRICE_OPTION_NAME,
        price: data.bookingPrice,
        isDefault: true,
        createdById: user.id,
      } as TrainingPriceOption,
    ];

    training.slotOptions = [
      {
        name: DEFAULTS.SLOT_OPTION_NAME,
        quantity: data.quantity,
        startTime: DEFAULTS.SLOT_START_TIME,
        isDefault: false,
        isAllDay: true,
        createdById: user.id,
      } as TrainingSlotOption,
    ];
    const createdTraining = await this.trainingRepository.saveWithAudit(
      training,
      user.id,
    );

    return this.trainingMapper.mapAsync(
      createdTraining,
      Training,
      ViewTrainingDetailsDto,
    );
  }

  async findTrainings(
    assetFilter: AssetFilterDto,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewAssetListingDto>> {
    const filter = new BaseFilterDto<Training>();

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

    const builder = this.trainingRepository.advanceFilterBuilder(filter);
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
        'wishlist.trainingId=al.id AND wishlist.userId =:userId',
        { userId: user.id },
      );
    }
    if (!user || user.active_role === Role.CUSTOMER) {
      builder.innerJoin('al.schedule', 'schedule', 'schedule.trainingId=al.id');
    }

    const totalCount = await builder.getCount();
    const trainings = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.trainingMapper.mapArrayAsync(
        trainings,
        Training,
        ViewAssetListingDto,
      ),
    };
  }

  async filterTrainings(
    filter: BaseFilterDto<Training>,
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

    const builder = this.trainingRepository.advanceFilterBuilder(filter);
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
    const trainings = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.trainingMapper.mapArrayAsync(
        trainings,
        Training,
        ViewAssetListingDto,
      ),
    };
  }

  async removeTraining(id: string, user: AuthPayload): Promise<DeleteResponse> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const training = await this.trainingRepository.findOneOrThrowError({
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
        trainingReferrals: true,
        wishlist: true,
      },
    });

    // Do in parallel Promise.all
    const [updatedTraining, deletedTraining] = await Promise.all([
      this.trainingRepository.update(id, {
        slug: `${training.slug}-${Date.now()}`,
        updatedById: user.id,
      }),
      this.trainingRepository.softRemove(training),
    ]);

    return { deletedId: deletedTraining.id };
  }

  async addTrainingToWishlist(slug: string, createdByUserId: string) {
    //TODO: Optimize query
    const [selectQuery, params] = this.trainingRepository.repo
      .createQueryBuilder('training')
      .select('training.id', 'trainingId')
      .addSelect(':userId', 'userId')
      .where('slug = :slug', { slug: slug })
      .setParameter('userId', createdByUserId)
      .getQueryAndParameters();

    const wishlist = await this.trainingWishlistRepository.repo.query(
      `INSERT INTO training_wishlist (training_id,user_id) ${selectQuery}`,
      params,
    );

    return MESSAGE.WISHLIST_SUCCESS;
  }

  async removeTrainingFromWishlist(slug: string, createdByUserId: string) {
    const [selectQuery, params] = this.trainingRepository.repo
      .createQueryBuilder('training')
      .select('training.id', 'trainingId')
      .where('slug = :slug', { slug: slug })
      .getQueryAndParameters();

    const delteResult = await this.trainingWishlistRepository.repo.query(
      `DELETE FROM training_wishlist where training_id = (${selectQuery}) AND user_id = '${createdByUserId}'`,
      params,
    );

    return MESSAGE.WISHLIST_REMOVE;
  }

  async getTrainingRatingAttributes() {
    const ratingAttributes =
      await this.trainingRatingAttributeRepository.findAll();
    // return ratingAttributes;

    const mappedRatingAttributes = await this.trainingMapper.mapArrayAsync(
      ratingAttributes,
      TrainingRatingAttribute,
      ViewAssetAttributeDto,
    );

    const totalCount = mappedRatingAttributes.length;
    return {
      totalCount,
      rows: mappedRatingAttributes,
    };
  }

  async addTrainingRatingAttribute(
    trainingAttributeDto: CreateAssetAttributeDto,
    userId: string,
  ) {
    const mappedTrainingAttribute = this.trainingMapper.map(
      trainingAttributeDto,
      CreateAssetAttributeDto,
      TrainingRatingAttribute,
    );
    mappedTrainingAttribute.createdById = userId;

    const createdAttribute = await this.trainingRatingAttributeRepository.repo
      .createQueryBuilder()
      .insert()
      .into(TrainingRatingAttribute)
      .values(mappedTrainingAttribute)
      .orUpdate(['deleted_at', 'created_by_id'], ['name'], {
        skipUpdateIfNoValuesChanged: true,
        upsertType: 'on-duplicate-key-update',
      })
      .returning(['id'])
      .execute();
    trainingAttributeDto.id = createdAttribute.identifiers[0].id;

    return trainingAttributeDto;
  }

  async removeTrainingRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const attribute =
      await this.trainingRatingAttributeRepository.findOneOrThrowError({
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
      await this.trainingRatingAttributeRepository.softRemoveWithAudit(
        attribute,
        removedByUserId,
      );

    // Decrement Sum and Count in Training entity corresponding to each attributeStat(TrainingRatingStats)
    const promises = [];
    for (const attributeStat of attribute.attributeStats) {
      promises.push(
        this.trainingRepository.decrement(
          { id: attributeStat.trainingId },
          'ratingsSum',
          attributeStat.sum,
        ),
        this.trainingRepository.decrement(
          { id: attributeStat.trainingId },
          'ratingsCount',
          attributeStat.count,
        ),
      );
    }

    await Promise.all(promises);

    return { deletedId: deletedAttribute.id };
  }

  async getTrainingRatings(trainingId: string) {
    const ratings = await this.trainingRatingAttributeRepository.repo
      .createQueryBuilder('ratingAttribute')
      // .where('attributeStats.trainingId=:trainingId', { trainingId })
      .leftJoinAndSelect(
        'ratingAttribute.attributeStats',
        'attributeStats',
        'attributeStats.trainingId=:trainingId',
        { trainingId },
      )
      .getMany();

    const mappedRatings = await this.trainingMapper.mapArrayAsync(
      ratings,
      TrainingRatingAttribute,
      AssetAverageRatingDto,
    );

    const totalCount = mappedRatings.length;
    return {
      totalCount,
      rows: mappedRatings,
    };
  }

  async getTrainingReviews(
    filter: PaginationFilterDto,
    trainingId: string,
  ): Promise<PaginatedResponse<ViewAssetReviewDetailsDto>> {
    const page = filter.page ?? PAGINATION.PAGE;
    const pageSize = filter.pageSize ?? PAGINATION.LIMIT;

    const [reviews, totalCount] =
      await this.trainingReviewRepository.repo.findAndCount({
        where: {
          trainingId: trainingId,
          reviewType: ReviewType.REVIEW,
        },
        relations: {
          user: true,
          trainingRatings: {
            ratingAttribute: true,
          },
          training: { company: true },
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
          training: { id: true, company: { displayName: true } },
        },
        order: { createdAt: 'DESC' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      });
    // return reviews;

    const mappedReviews = await this.trainingMapper.mapArrayAsync(
      reviews,
      TrainingReview,
      ViewAssetReviewDto,
    );

    // Filter comments from child reviews and set full name to company name
    mappedReviews.forEach((review) => {
      review.childReviews = review.childReviews.filter((childReview) => {
        if (childReview.reviewType === ReviewType.COMMENT) {
          childReview.fullName = reviews[0].training.company.displayName;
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

  async addTrainingReview(
    reviewData: CreateAssetReviewDto,
    userId: string,
    bookingNumber: string,
  ) {
    // reviewData.userId = userId;
    // reviewData.trainingId = trainingId;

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
      throw new BadRequestException('You have not Bought this Training');
    }
    if (booking.assetType !== AssetType.TRAINING) {
      throw new BadRequestException(
        'This Asset Type is not available in your Booking',
      );
    }
    if (booking.status !== BookingStatusType.COMPLETED) {
      throw new BadRequestException('You have not completed this Training');
    }

    const trainingReview = this.trainingMapper.map(
      reviewData,
      CreateAssetReviewDto,
      TrainingReview,
    );

    // try/catch???
    if (reviewData.ratings && reviewData.ratings.length > 0) {
      const trainingRatings = reviewData.ratings.map((rating) => {
        const trainingRating = this.trainingMapper.map(
          rating,
          CreateAssetRatingDto,
          TrainingReviewRating,
        );
        return trainingRating;
      });

      trainingReview.trainingRatings = trainingRatings;
    } else {
      // throw error for required ratings - this should be validated by Joi already
      // before it gets here.
    }

    trainingReview.userId = userId;
    trainingReview.trainingId = booking.assetId;
    trainingReview.bookingId = booking.id;

    // Create Feedback
    if (reviewData.feedback) {
      const feedback = new TrainingReview();
      feedback.userId = userId;
      feedback.trainingId = booking.assetId;
      feedback.bookingId = booking.id;
      feedback.review = reviewData.feedback;
      feedback.reviewType = ReviewType.FEEDBACK;
      feedback.createdById = userId;

      trainingReview.childReviews = [feedback];
    }

    const createdTrainingReview =
      await this.trainingReviewRepository.saveWithAudit(trainingReview, userId);

    // return createdTrainingReview;

    return reviewData;
  }

  async removeTrainingReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const review = await this.trainingReviewRepository.findOneOrThrowError({
      where: {
        id: reviewId,
      },
      relations: {
        trainingRatings: true,
      },
    });

    const deletedReview =
      await this.trainingReviewRepository.softRemoveWithAudit(
        review,
        removedByUserId,
      );

    return { deletedId: deletedReview.id };
  }

  async getTrainingReviewDetails(
    user: AuthPayload,
    id: string,
    isBookingId: boolean,
  ): Promise<ViewAssetReviewDetailsDto> {
    const filterCondition: FindOptionsWhere<TrainingReview> = isBookingId
      ? { bookingId: id }
      : { id: id };

    const review = await this.trainingReviewRepository.findOneOrThrowError({
      where: {
        ...filterCondition,
        reviewType: ReviewType.REVIEW,
      },
      relations: {
        trainingRatings: {
          ratingAttribute: true,
        },
        childReviews: true,
      },
    });
    // return review;

    // Make left join of trainingRatings with ratingAttributes
    // and make ratings value null if not found in review

    const ratingAttributes =
      await this.trainingRatingAttributeRepository.findAll();

    ratingAttributes.forEach((attribute) => {
      const foundRating = review.trainingRatings.find(
        (rating) => rating.ratingAttributeId === attribute.id,
      );
      if (!foundRating) {
        review.trainingRatings.push({
          value: null,
          ratingAttribute: attribute,
        } as TrainingReviewRating);
      }
    });

    const mappedReview = await this.trainingMapper.mapAsync(
      review,
      TrainingReview,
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
    const review = await this.trainingReviewRepository.findOneOrThrowError({
      where: { id: reviewId, reviewType: ReviewType.REVIEW },
      select: {
        training: { companyId: true },
      },
      relations: { training: true },
    });

    // Check Validations
    if (review.training.companyId !== user.active_companyId) {
      throw new BadRequestException(
        'You can only comment on reviews of your own training',
      );
    }

    const reviewComment = new TrainingReview();
    reviewComment.review = commentDto.comment;
    reviewComment.userId = user.id;
    reviewComment.trainingId = review.trainingId;
    reviewComment.bookingId = review.bookingId;
    reviewComment.parentReviewId = review.id;
    reviewComment.reviewType = ReviewType.COMMENT;

    await this.trainingReviewRepository.saveWithAudit(reviewComment, user.id);

    return commentDto;
  }

  async updateTrainingStatus(
    idOrSlug: string,
    user: AuthPayload,
    status: ListingStatus,
    remarks?: string,
  ): Promise<string> {
    if (!isStatusAllowedForRole(user.active_role, status)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const training = await this.trainingRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
      relations: { infoSections: true },
      select: {
        id: true,
        name: true,
        status: true,
        companyId: true,
        maximumPrice: true,
        minimumPrice: true,
        commission: true,
        isApproved: true,
        isRefundable: true,
      },
    });

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      training.companyId,
    );

    if (
      !isStatusAllowedForUpdate(training.status, status) ||
      (status === ListingStatus.PUBLISHED && !training.isApproved)
    ) {
      throw new BadRequestException(`Update to ${status} not allowed.`);
    }
    const updates: DeepPartial<Training> = { status, updatedById: user.id };

    switch (status) {
      case ListingStatus.APPROVED: {
        const validation = checkRequired<Training>(training, [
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
        //check if the training has atleast one schedule
        const schedules = await this.trainingScheduleRepository.repo.count({
          where: {
            trainingId: training.id,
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
          training.infoSections.length <
            SCHEMA_VALIDATIONS.DYNAMIC_SECTION.MIN_COUNT ||
          training.isRefundable === null ||
          training.isRefundable === undefined
        ) {
          throw new BadRequestException(MESSAGE.PUBLISH_WITH_INCOMPLETE_DATA);
        }
        break;
      }
      default:
        break;
    }

    await this.trainingRepository.update({ id: training.id }, updates);
    await this.trainingStatusHistoryRepository.save({
      trainingId: training.id,
      status,
      createdById: user.id,
      remarks,
    });

    if (status !== ListingStatus.DRAFT) {
      await EmailHelper.getInstance().sendUpdateAssetStatusMail(
        status,
        user.active_role,
        'training',
        vendorEmail,
        training.name,
        remarks,
      );
    }

    return `Training status successfully updated to ${status}`;
  }

  private completeReferralUrl(slug: string, referralCode: string) {
    return FRONTEND_URL + '/training/' + slug + '?ref=' + referralCode;
  }

  async getSharingDetails(idOrSlug: string): Promise<AssetSharingDetailsDto> {
    const training = await this.trainingRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
    });

    const completeUrl = this.completeReferralUrl(
      training.slug,
      training.referralCode,
    );

    return {
      isRequestOnly: training.isRequestOnly,
      referralUrl: training.isRequestOnly ? completeUrl : null,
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
      const training = await this.trainingRepository.findOneOrThrowError({
        where: getfilterCondition(idOrSlug),
      });

      if (record.whitelistedEmails?.length > 0) {
        const trainingReferrals = record.whitelistedEmails.map((email) => {
          let referral = new TrainingReferral();
          referral.trainingId = training.id;
          referral.email = email;
          referral.source = ReferralSourceType.WHITELIST;
          referral.requestStatus = ReferralRequestStatus.APPROVED;
          referral.createdById = user.id;
          return referral;
        });

        const createdTrainingReferrals =
          await this.trainingReferralRepository.repo.upsert(trainingReferrals, [
            'email',
            'trainingId',
          ]);

        message_ = 'Emails Successfully Added to Whitelist';
        // Send email to all whitelisted emails --> Not Sending Now
      }

      if (training.isRequestOnly) {
        return {
          isRequestOnly: training.isRequestOnly,
          referralUrl: this.completeReferralUrl(
            training.slug,
            training.referralCode,
          ),
          message_: message_,
        };
      } else if (training.referralCode) {
        await this.trainingRepository.update(getfilterCondition(idOrSlug), {
          isRequestOnly: true,
          updatedById: user.id,
        });

        const completeUrl = this.completeReferralUrl(
          training.slug,
          training.referralCode,
        );

        return {
          isRequestOnly: true,
          referralUrl: completeUrl,
          message_: message_,
        };
      }

      const generatedCode = Date.now().toString();
      await this.trainingRepository.update(getfilterCondition(idOrSlug), {
        isRequestOnly: true,
        referralCode: generatedCode,
        updatedById: user.id,
      });

      const completeUrl = this.completeReferralUrl(
        training.slug,
        generatedCode,
      );

      return {
        isRequestOnly: true,
        referralUrl: completeUrl,
        message_: message_,
      };
    } else {
      await this.trainingRepository.update(getfilterCondition(idOrSlug), {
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

  async addTrainingReferralRequest(
    referralData: AssetReferralDto,
    user: AuthPayload,
    trainingId: string,
  ) {
    // referralData.userId = userId;
    // referralData.trainingId = assetId;

    const training = await this.trainingRepository.findOneOrThrowError({
      where: { id: trainingId },
      select: {
        name: true,
        isRequestOnly: true,
        referralCode: true,
        companyId: true,
      },
    });

    // If Source is referral then check the referral Code
    if (referralData.source === ReferralSourceType.REFERRAL) {
      if (!training.isRequestOnly) {
        throw new BadRequestException(MESSAGE.INVALID_REFERRAL_REQUEST);
      }
      if (training.referralCode !== referralData.referralCode) {
        throw new BadRequestException(MESSAGE.INVALID_DATA);
      }
    }

    // Check if the user has already requested for referral in last 15 days
    const pastReferralRequest = await this.trainingReferralRepository.findOne({
      where: {
        email: user.email,
        trainingId,
      },
    });

    if (
      pastReferralRequest &&
      moment(pastReferralRequest.updatedAt) > moment().subtract(15, 'days')
    ) {
      throw new BadRequestException(
        'You have already requested for referral. You can request again after 15 days.',
      );
    }

    const trainingReferral = this.trainingMapper.map(
      referralData,
      AssetReferralDto,
      TrainingReferral,
    );

    trainingReferral.userId = user.id;
    trainingReferral.trainingId = trainingId;
    trainingReferral.email = user.email;
    trainingReferral.createdById = user.id;
    trainingReferral.deletedAt = null;
    trainingReferral.updatedAt = new Date();

    const createdTrainingReferral =
      await this.trainingReferralRepository.repo.upsert(trainingReferral, [
        'email',
        'trainingId',
      ]);

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      training.companyId,
    );

    await EmailHelper.getInstance().sendReferralRequestStatusMail(
      'REFERRAL_REQUESTED',
      AssetType.TRAINING,
      vendorEmail,
      training.name,
      user.email,
      Role.VENDOR,
    );

    // TODO: Send email to user
    await EmailHelper.getInstance().sendReferralRequestStatusMail(
      'REFERRAL_USER',
      AssetType.TRAINING,
      user.email,
      training.name,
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

    const updates: DeepPartial<Training> = {
      refundRemarks: data.refundRemarks,
      updatedById: user.id,
    };

    await this.trainingRepository.update(getfilterCondition(idOrSlug), updates);

    return data;
  }

  async getRefundPolicy(idOrSlug: string): Promise<AssetRefundDto> {
    const training = await this.trainingRepository.findOne({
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

    const refundPolicy = this.trainingMapper.map(
      training,
      Training,
      AssetRefundDto,
    );

    return refundPolicy;
  }

  async getAllPoliciesOfTraining(trainingId: string) {
    const allPolicies = await this.trainingRefundPolicyRepository.findAll({
      where: { trainingId },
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

    const training = await this.trainingRepository.findOneOrThrowError({
      where: { id },
      select: { id: true, isRefundable: true, refundRemarks: true },
    });
    // get all policies of training
    const allPolicies = await this.getAllPoliciesOfTraining(id);

    let policiesToBeDeleted = [];
    let policiesToBeUpdated = [];
    if (data.nonRefundable) {
      policiesToBeDeleted = allPolicies;
    } else {
      policiesToBeDeleted = allPolicies.filter(
        (policy) => !data.policies.some((p) => p.id === policy.id),
      );
      policiesToBeUpdated = (
        await this.trainingMapper.mapArrayAsync(
          data.policies,
          AssetRefundPolicyDto,
          TrainingRefundPolicy,
        )
      ).map((policy) => {
        return { ...policy, trainingId: id };
      });
    }

    if (policiesToBeDeleted.length > 0) {
      await this.trainingRefundPolicyRepository.softRemoveListWithAudit(
        policiesToBeDeleted,
        user.id,
      );
    }
    if (policiesToBeUpdated.length > 0) {
      await this.trainingRefundPolicyRepository.saveMultipleWithAudit(
        policiesToBeUpdated,
        user.id,
      );
    }
    await this.trainingRepository.update(id, {
      refundRemarks: data.refundRemarks ?? training.refundRemarks,
      isRefundable:
        data.nonRefundable !== null
          ? !data.nonRefundable
          : training.isRefundable,
      updatedById: user.id,
    });

    return {
      refundRemarks: data.refundRemarks,
      policies: data.nonRefundable
        ? []
        : await this.getAllPoliciesOfTraining(id),
      nonRefundable: data.nonRefundable,
    };
  }

  async createPriceOption(idOrSlug, option: CreatePriceOptionDto, user) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const training = await this.trainingRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
    });
    if (
      option.price < training.minimumPrice ||
      option.price > training.maximumPrice
    ) {
      throw new BadRequestException(
        `Price should be between ${training.minimumPrice} and ${training.maximumPrice}`,
      );
    }
    const priceOption = await this.trainingMapper.map(
      option,
      PriceOptionDto,
      TrainingPriceOption,
    );
    priceOption.trainingId = training.id;
    priceOption.createdById = user.id;
    if (option.isDefault) {
      await this.trainingPriceOptionRepository.repo
        .createQueryBuilder()
        .update(TrainingPriceOption)
        .set({ isDefault: false })
        .where('training_id = :pid', { pid: priceOption.trainingId })
        .andWhere('is_default = true')
        .andWhere('deleted_at is NULL')
        .execute();
    }

    const isDuplicate = await this.trainingPriceOptionRepository.findOne({
      where: {
        trainingId: training.id,
        name: option.name,
      },
      select: { id: true },
    });
    if (isDuplicate) {
      throw new BadRequestException('Option with same name already exists');
    }

    const createdOption = await this.trainingPriceOptionRepository.repo
      .createQueryBuilder()
      .insert()
      .into(TrainingPriceOption)
      .values(priceOption)
      .orUpdate(
        ['deleted_at', 'is_default', 'description', 'price', 'updated_at'],
        ['training_id', 'name'],
        {
          skipUpdateIfNoValuesChanged: true,
          upsertType: 'on-duplicate-key-update',
        },
      )
      .returning(['id'])
      .execute();
    option.id = createdOption.raw[0].id;

    const existingEligibleSlots = (
      await this.trainingCustomSlotRepository.repo
        .createQueryBuilder('slots')
        .leftJoinAndSelect('slots.schedule', 'schedule')
        .where('schedule.trainingId = :id', { id: training.id })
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
          createdById: user.id,
          name: option.name,
          isActive: option.updateExistingSlots,
        } as TrainingCustomPrice;
      });
      await this.trainingCustomPriceRepository.saveMultipleWithAudit(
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
    const updates: DeepPartial<TrainingPriceOption> = {
      ...option,
      updatedById: user.id,
    };
    const priceOption =
      await this.trainingPriceOptionRepository.findOneOrThrowError({
        where: {
          id: optionId,
        },
        relations: { training: true },
        select: {
          id: true,
          trainingId: true,
          training: { id: true, minimumPrice: true, maximumPrice: true },
        },
      });
    if (
      option.price &&
      (option.price < priceOption.training.minimumPrice ||
        option.price > priceOption.training.maximumPrice)
    ) {
      throw new BadRequestException(
        `Price should be between ${priceOption.training.minimumPrice} and ${priceOption.training.maximumPrice}`,
      );
    }
    if (option.isDefault) {
      await this.trainingPriceOptionRepository.repo
        .createQueryBuilder()
        .update(TrainingPriceOption)
        .set({ isDefault: false })
        .where('training_id = :pid', { pid: priceOption.trainingId })
        .andWhere('id != :id', { id: optionId })
        .andWhere('is_default = true')
        .andWhere('deleted_at is NULL')
        .execute();
    }
    const updatedOption = await this.trainingPriceOptionRepository.update(
      optionId,
      updates,
    );

    return this.trainingMapper.mapAsync(
      updates,
      TrainingPriceOption,
      PriceOptionDto,
    );
  }

  async getPriceOptions(trainingId: string): Promise<PriceOptionDto[]> {
    const options = await this.trainingPriceOptionRepository.findAll({
      where: { trainingId: trainingId },
      order: { updatedAt: 'DESC' },
    });
    return this.trainingMapper.mapArrayAsync(
      options,
      TrainingPriceOption,
      PriceOptionDto,
    );
  }

  async removePriceOption(
    id: string,
    user: AuthPayload,
  ): Promise<DeleteResponse> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const option = await this.trainingPriceOptionRepository.findOneOrThrowError(
      {
        where: {
          id,
        },
      },
    );

    if (option.isDefault) {
      throw new BadRequestException('Default option cannot be deleted');
    }

    const deletedOption =
      await this.trainingPriceOptionRepository.softRemoveWithAudit(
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
    const training = await this.trainingRepository.findOneOrThrowError({
      where: { id },
      select: { bookingPrice: true, status: true },
    });
    if (training.status === ListingStatus.PUBLISHED) {
      throw new BadRequestException(
        'Commission, Min Price and Max Price cannot be updated for published training. First Unlist the training to update any of these.',
      );
    }
    if (
      (data.minPrice && data.minPrice > training.bookingPrice) ||
      (data.maxPrice && data.maxPrice < training.bookingPrice)
    ) {
      throw new BadRequestException(
        'Regular price should be between the Minimum and Maximum price range.',
      );
    }
    const mappedTraining = await this.trainingMapper.mapAsync(
      data,
      CommissionDto,
      Training,
    );
    const result = await this.trainingRepository.update(id, {
      ...mappedTraining,
      updatedById: userId,
    });
    return data;
  }

  async updatePrice(
    id: string,
    price: number,
    user: AuthPayload,
  ): Promise<number> {
    const training = await this.trainingRepository.findOneOrThrowError({
      where: { id, companyId: user.active_companyId },
      select: { minimumPrice: true, maximumPrice: true },
    });
    if (
      (training.maximumPrice && price > training.maximumPrice) ||
      (training.minimumPrice && price < training.minimumPrice)
    ) {
      throw new BadRequestException(
        'Regular price should be between the Minimum and Maximum price range.',
      );
    }

    const result = await this.trainingRepository.update(id, {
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
    const training = await this.trainingRepository.findOneOrThrowError({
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
    return this.trainingMapper.mapAsync(training, Training, CommissionDto);
  }

  async createSlotOption(trainingId, option: CreateSlotOptionDto, user) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const slotOption = await this.trainingMapper.map(
      option,
      SlotOptionDto,
      TrainingSlotOption,
    );
    slotOption.trainingId = trainingId;
    slotOption.createdById = user.id;
    const isDuplicate = await this.trainingSlotOptionRepository.findOne({
      select: { id: true },
      where: [
        {
          trainingId,
          startTime: option.startTime,
          endTime: option.endTime,
        },
        { trainingId, name: option.name },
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
      await this.trainingScheduleRepository.repo
        .createQueryBuilder('schedule')
        .leftJoinAndSelect('schedule.slotOptions', 'slotOptions', condition, {
          startTime: option.startTime,
          endTime: option.endTime,
        })
        .where('schedule.trainingId = :trainingId', { trainingId })
        .andWhere('schedule.startDate >= :startDate', {
          startDate: getToday(),
        })
        .getMany()
    ).filter((s) => s.slotOptions.length === 0);

    const createdOption = await this.trainingSlotOptionRepository.repo
      .createQueryBuilder()
      .insert()
      .into(TrainingSlotOption)
      .values(slotOption)
      // .orUpdate(['deleted_at', 'is_default', 'quantity', 'updated_at', 'name'],)
      .returning(['id'])
      .execute();
    option.id = createdOption.raw[0].id;

    if (existingEligibleSchedule.length > 0) {
      const priceOptions = await this.trainingPriceOptionRepository.findAll({
        where: { trainingId },
      });
      const slotsToAdd: TrainingCustomSlot[] = existingEligibleSchedule.map(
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
          } as TrainingCustomSlot;
        },
      );
      await this.trainingCustomSlotRepository.repo
        .createQueryBuilder()
        .insert()
        .into(TrainingCustomSlot)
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
      let slotPrices: TrainingCustomPrice[] = [];
      slotsToAdd.forEach((slot) => {
        priceOptions.forEach((priceOption) => {
          slotPrices.push({
            slotId: slot.id,
            priceOptionId: priceOption.id,
            price: priceOption.price,
            name: priceOption.name,
            createdById: user.id,
          } as TrainingCustomPrice);
        });
      });

      await this.trainingCustomPriceRepository.repo
        .createQueryBuilder()
        .insert()
        .into(TrainingCustomPrice)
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
    const updates: DeepPartial<TrainingSlotOption> = {
      ...option,
      updatedById: user.id,
    };
    const slotOption =
      await this.trainingSlotOptionRepository.findOneOrThrowError({
        where: {
          id: optionId,
        },
        select: { startTime: true, endTime: true, trainingId: true },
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
    //   await this.trainingSlotOptionRepository.repo
    //     .createQueryBuilder()
    //     .update(TrainingSlotOption)
    //     .set({ isDefault: false })
    //     .where('training_id = :pid', { pid: slotOption.trainingId })
    //     .andWhere('id != :id', { id: optionId })
    //     .andWhere('is_default = true')
    //     .andWhere('deleted_at is NULL')
    //     .execute();
    // }
    const updatedOption = await this.trainingSlotOptionRepository.update(
      optionId,
      updates,
    );

    return this.trainingMapper.mapAsync(
      updates,
      TrainingSlotOption,
      SlotOptionDto,
    );
  }

  async getSlotOptions(trainingId: string): Promise<SlotOptionDto[]> {
    const options = await this.trainingSlotOptionRepository.findAll({
      where: { trainingId: trainingId },
      order: { updatedAt: 'DESC' },
    });
    return this.trainingMapper.mapArrayAsync(
      options,
      TrainingSlotOption,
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
    const option = await this.trainingSlotOptionRepository.findOneOrThrowError({
      where: {
        id,
      },
    });

    if (option.isDefault) {
      throw new BadRequestException('Default option cannot be deleted');
    }

    const deletedOption =
      await this.trainingSlotOptionRepository.softRemoveWithAudit(
        { id, createdById: user.id },
        user.id,
      );

    return { deletedId: deletedOption.id };
  }

  //TODO: restrict change if future events are planned
  async setScheduleType(
    trainingId: string,
    data: AssetScheduleTypeDto,
    user: AuthPayload,
  ): Promise<string> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const hasFutureEvents = await this.trainingScheduleRepository.repo.count({
      where: { trainingId, startDate: MoreThan(new Date()) },
    });

    if (hasFutureEvents > 0) {
      throw new BadRequestException(
        'Cannot change schedule type as future events are planned',
      );
    }
    const result = await this.trainingRepository.update(
      { id: trainingId, companyId: user.active_companyId },
      { ...data, createdById: user.id },
    );
    return result.affected > 0
      ? MESSAGE.UPDATE_SUCCESS
      : MESSAGE.UPDATE_FAILURE;
  }

  async createSchedule(
    trainingId: string,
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

    //check if the end date is future date
    const training = await this.trainingRepository.findOneOrThrowError({
      where: { id: trainingId },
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

    //check if the training belongs to the user's company
    if (training.companyId !== user.active_companyId) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    let schedulesToUpsert: TrainingSchedule[] = [
      {
        ...(await this.trainingMapper.mapAsync(
          data,
          AssetScheduleDto,
          TrainingSchedule,
        )),
        createdById: user.id,
        trainingId,
        slotOptions: (
          await this.trainingMapper.mapArrayAsync(
            training.slotOptions,
            TrainingSlotOption,
            TrainingCustomSlot,
          )
        ).map((slot) => {
          slot.createdById = user.id;
          return slot;
        }),
      },
    ];

    //resctricting to create only one schedule for non-recurring training
    if (!training.isRecurring) {
      const existingSchedule = await this.trainingScheduleRepository.repo.count(
        {
          where: [
            {
              trainingId: training.id,
              startDate: MoreThanOrEqual(getToday()),
            },
          ],
        },
      );
      if (existingSchedule > 0) {
        throw new BadRequestException('Schedule already exists');
      }
    }

    if (!training.isMultiday) {
      training.dateRange.begin = data.startDate;
      training.dateRange.end = data.endDate ?? data.startDate;
      if (!training.isRecurring) {
        if (data.endDate.getDate() !== data.startDate.getDate()) {
          throw new BadRequestException('Start day and End day should be same');
        }
        schedulesToUpsert[0].endDate = data.startDate;
      } else {
        if (!data.endDate) {
          throw new BadRequestException('End date is required');
        }

        schedulesToUpsert = getDatesBetween(data.startDate, data.endDate).map(
          (date) => {
            return {
              startDate: date,
              endDate: date,
              status: data.status,
              createdById: user.id,
              trainingId,
            } as TrainingSchedule;
          },
        );
        schedulesToUpsert.forEach((sch) => {
          sch.slotOptions = this.trainingMapper
            .mapArray(
              training.slotOptions,
              TrainingSlotOption,
              TrainingCustomSlot,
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
        !training.dateRange?.begin ||
        training.dateRange?.begin > data.startDate
      ) {
        training.dateRange.begin = data.startDate;
      }
      if (!training.dateRange?.end || training.dateRange?.end < data.endDate) {
        training.dateRange.end = data.endDate;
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
        training.duration
      ) {
        throw new BadRequestException(
          `Duration must be ${training.duration} days`,
        );
      }
    }

    await Promise.all([
      this.trainingRepository.saveWithAudit(training, user.id),
      this.trainingScheduleRepository.repo
        .createQueryBuilder()
        .insert()
        .into(TrainingSchedule)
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
          ['start_date', 'end_date', 'training_id'],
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
    await this.trainingCustomSlotRepository.repo
      .createQueryBuilder()
      .insert()
      .into(TrainingCustomSlot)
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

    let slotPrices: TrainingCustomPrice[] = [];
    slotsToUpdate.forEach((slot) => {
      training.priceOptions.forEach((priceOption) => {
        slotPrices.push({
          slotId: slot.id,
          priceOptionId: priceOption.id,
          price: priceOption.price,
          name: priceOption.name,
          createdById: user.id,
        } as TrainingCustomPrice);
      });
    });

    await this.trainingCustomPriceRepository.repo
      .createQueryBuilder()
      .insert()
      .into(TrainingCustomPrice)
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
    return this.trainingMapper.mapArrayAsync(
      schedulesToUpsert,
      TrainingSchedule,
      AssetScheduleDto,
    );
  }

  async getSchedule(
    slugOrId: string,
    user: AuthPayload,
  ): Promise<AssetScheduleDto_> {
    const filterCondition = getfilterCondition(
      slugOrId,
    ) as FindOptionsWhere<Training>;
    if (!user?.active_role || user?.active_role === Role.CUSTOMER) {
      filterCondition.status = ListingStatus.PUBLISHED;
      filterCondition.schedule = { startDate: MoreThanOrEqual(new Date()) };
    }
    const training = await this.trainingRepository.findOne({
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
    return await this.trainingMapper.mapAsync(
      training,
      Training,
      AssetScheduleDto_,
    );
  }

  async getScheduleById(
    scheduleId: string,
    user: AuthPayload,
  ): Promise<AssetScheduleDto> {
    const queryBuilder = this.trainingScheduleRepository.repo
      .createQueryBuilder('schedule')
      .select('schedule.id')
      .addSelect('schedule.trainingId')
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

    return await this.trainingMapper.mapAsync(
      schedule,
      TrainingSchedule,
      AssetScheduleDto,
    );
  }

  async getScheduledSlotById(id: string, user: AuthPayload) {
    const slot = await this.trainingCustomSlotRepository.findOneOrThrowError({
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

    return await this.trainingMapper.mapAsync(
      slot,
      TrainingCustomSlot,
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
      await this.trainingCustomSlotRepository.findOneOrThrowError({
        where: { id },
        select: {
          id: true,
          startTime: true,
          endTime: true,
          quantity: true,
          bookedQuantity: true,
          schedule: {
            id: true,
            training: { id: true, minimumPrice: true, maximumPrice: true },
          },
        },
        relations: { schedule: { training: true }, priceOptions: true },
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

    const slot = await this.trainingMapper.mapAsync(
      data,
      ScheduledSlotDto,
      TrainingCustomSlot,
    );
    slot.id = id;
    slot.updatedById = user.id;
    slot.priceOptions = undefined;

    if (data.priceOptions) {
      const priceOptionsToUpdate = this.trainingMapper.mapArray(
        data.priceOptions,
        CustomPriceDto,
        TrainingCustomPrice,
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
          priceOption.price > existingSlot.schedule.training.maximumPrice ||
          priceOption.price < existingSlot.schedule.training.minimumPrice
        ) {
          throw new BadRequestException(
            `Price should be between ${existingSlot.schedule.training.minimumPrice} and ${existingSlot.schedule.training.maximumPrice}`,
          );
        }
        if (priceOption.id) {
          priceOption.updatedById = user.id;
        } else {
          priceOption.createdById = user.id;
        }
        priceOption.slotId = id;
      });
      await this.trainingCustomPriceRepository.saveMultipleWithAudit(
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

    const result = await this.trainingCustomSlotRepository.repo.update(
      { id },
      slot,
    );

    // Send Emails to Waitlisted Slots
    if (slotIdsToSendEmail.length > 0) {
      await this.waitlistService.sendEmailToAllWaitlistedSlots(
        slotIdsToSendEmail,
        AssetType.TRAINING,
      );
    }

    return data;
  }

  async updateSchedule(
    id: string,
    data: AssetScheduleDto,
    user: AuthPayload,
  ): Promise<AssetScheduleDto[] | string> {
    let result: TrainingSchedule;
    let training: Training;
    let scheduledToUpdate: TrainingSchedule[];

    //check if start date is future date
    if (data.startDate && data.startDate < getNextDay()) {
      throw new BadRequestException('Start date must be a future date');
    }

    const update = await this.trainingMapper.mapAsync(
      data,
      AssetScheduleDto,
      TrainingSchedule,
    );
    update.id = id;
    update.updatedById = user.id;
    let [startDate, endDate] = [update.startDate, update.endDate];
    let exstingStartDate, exstingEndDate;
    if (update.startDate || update.endDate) {
      result = await this.trainingScheduleRepository.findOneOrThrowError({
        where: { id },
        relations: { training: { slotOptions: true, priceOptions: true } },
        select: {
          id: true,
          trainingId: true,
          startDate: true,
          endDate: true,
          training: {
            id: true,
            dateRange: {},
            isMultiday: true,
            isRecurring: true,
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
        },
      });
      [exstingStartDate, exstingEndDate] = [
        new Date(result.training.dateRange.begin),
        new Date(result.training.dateRange.end),
      ];

      training = result.training;
      if (training.isMultiday) {
        startDate = startDate ?? result.startDate;
        endDate = endDate ?? result.endDate;
        training.dateRange.begin =
          training.dateRange.begin > startDate
            ? startDate
            : training.dateRange.begin;
        training.dateRange.end =
          training.dateRange.end < endDate ? endDate : training.dateRange.end;
      } else {
        training.dateRange.begin = startDate =
          startDate ??
          (training.isRecurring ? training.dateRange.begin : endDate);
        training.dateRange.end = endDate =
          endDate ??
          (training.isRecurring ? training.dateRange.end : startDate);
      }
      if (startDate > endDate) {
        throw new BadRequestException(
          'Start date mustbe greater than end date',
        );
      }
    }

    //TODO: REFRactor the update code
    if (training && !training.isMultiday && training.isRecurring) {
      const scheduleToDelete = await this.trainingScheduleRepository.findAll({
        where: [
          {
            trainingId: training.id,
            startDate: MoreThan(endDate),
          },
          {
            trainingId: training.id,
            startDate: And(LessThan(startDate), MoreThan(new Date())),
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
            AssetType.TRAINING,
          );
        if (confirmedBookingSchedule.length > 0) {
          const confirmedBookings = await (
            confirmedBookingSchedule as BookingTrainingSchedule[]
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
        await this.trainingScheduleRepository.softRemoveList(scheduleToDelete);
      }

      // ** new add only updates **

      // scheduledToUpdate = await getDatesBetween(startDate, endDate).map(
      //   (date) => {
      //     return {
      //       startDate: date,
      //       endDate: date,
      //       status: data.status ?? ScheduleStatus.AVAILABLE,
      //       createdById: user.id,
      //       trainingId: result.trainingId,
      //     } as TrainingSchedule;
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
          trainingId: result.trainingId,
        } as TrainingSchedule;
      });
      // ** new add only updates end **

      scheduledToUpdate.forEach((sch) => {
        sch.slotOptions = this.trainingMapper
          .mapArray(
            result.training.slotOptions,
            TrainingSlotOption,
            TrainingCustomSlot,
          )
          .map((slot) => {
            slot.scheduleId = sch.id;
            slot.createdById = user.id;
            return slot;
          });
      });
      const queryBuilder =
        this.trainingScheduleRepository.repo.createQueryBuilder();
      const insertResult = await queryBuilder
        .insert()
        .into(TrainingSchedule)
        .values(scheduledToUpdate)
        .orUpdate(
          ['updated_at', 'deleted_at'],
          ['start_date', 'end_date', 'training_id'],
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
        this.trainingCustomSlotRepository.repo.createQueryBuilder();
      const slotResult = await slotQueryBuilder
        .insert()
        .into(TrainingCustomSlot)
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

      let slotPrices: TrainingCustomPrice[] = [];
      slotsToUpdate.forEach((slot) => {
        result.training.priceOptions.forEach((priceOption) => {
          slotPrices.push({
            slotId: slot.id,
            priceOptionId: priceOption.id,
            price: priceOption.price,
            createdById: user.id,
          } as TrainingCustomPrice);
        });
      });
      await this.trainingCustomPriceRepository.repo
        .createQueryBuilder()
        .insert()
        .into(TrainingCustomPrice)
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
      if (training) {
        const existingSchedule =
          await this.trainingScheduleRepository.repo.count({
            where: [
              {
                trainingId: training.id,
                startDate: And(
                  LessThan(startDate),
                  MoreThanOrEqual(getToday()),
                ),
              },
              {
                trainingId: training.id,
                startDate: MoreThan(endDate),
              },
            ],
          });
        if (existingSchedule > 0) {
          // copy from training service
          throw new BadRequestException(
            'An Active Schedule already exists. Please reset it before creating a new one',
          );
        }
        update.startDate = startDate;
        update.endDate = endDate;
      }
      scheduledToUpdate = [
        await this.trainingScheduleRepository.saveWithAudit(update, user.id),
      ];
    }
    if (training) {
      await this.trainingRepository.update(
        { id: training.id },
        { dateRange: training.dateRange, updatedById: user.id },
      );
    }
    if (scheduledToUpdate.length === 0) return MESSAGE.UPDATE_SUCCESS;
    return await this.trainingMapper.mapArrayAsync(
      scheduledToUpdate,
      TrainingSchedule,
      AssetScheduleDto,
    );
  }
  async removeSchedule(id: string, user: AuthPayload) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const confirmedBookingSchedule =
      await this.bookingSerivice.getConfirmedBookings([id], AssetType.TRAINING);
    if (confirmedBookingSchedule.length > 0) {
      const confirmedBookings = await (
        confirmedBookingSchedule as BookingTrainingSchedule[]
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
    const schedule = await this.trainingScheduleRepository.findOneOrThrowError({
      where: {
        id,
      },
      relationLoadStrategy: 'query',
      relations: { slotOptions: { priceOptions: true }, training: true },
      select: {
        id: true,
        trainingId: true,
        training: { id: true, isMultiday: true, isRecurring: true },
        slotOptions: { id: true, priceOptions: { id: true } },
      },
    });

    const deletedSchedule =
      await this.trainingScheduleRepository.softRemoveWithAudit(
        schedule,
        user.id,
      );

    //Update training date range
    let trainingUpdate: DeepPartial<Training>;
    if (!schedule.training.isRecurring) {
      trainingUpdate = {
        dateRange: null,
        updatedById: user.id,
      };
    } else {
      const remainingSchedules = await this.trainingScheduleRepository.findAll({
        where: {
          trainingId: schedule.trainingId,
          startDate: MoreThanOrEqual(getToday()),
        },
        order: { startDate: 'ASC' },
      });
      if (remainingSchedules.length === 0) {
        trainingUpdate = {
          dateRange: null,
          updatedById: user.id,
        };
      } else {
        const dateRange = new Range<Date>(
          remainingSchedules[0].startDate,
          remainingSchedules[remainingSchedules.length - 1].endDate,
        );
        trainingUpdate = {
          dateRange: dateRange,
          updatedById: user.id,
        };
      }
    }
    await this.trainingRepository.update(
      { id: schedule.trainingId },
      trainingUpdate,
    );

    return { deletedId: deletedSchedule.id };
  }

  async setAutoDraftOnUpdate(
    idOrSlug: string,
    user: AuthPayload,
    remarks: string,
  ): Promise<Training> {
    const training = await this.trainingRepository.findOne({
      where: getfilterCondition(idOrSlug),
      select: { id: true, isApproved: true, status: true },
    });

    if (
      training.isApproved ||
      training.status === ListingStatus.REVIEW_REQUESTED ||
      training.status === ListingStatus.PENDING ||
      training.status === ListingStatus.UNLISTED
    ) {
      await this.trainingRepository.update(training.id, {
        isApproved: false,
        status: ListingStatus.DRAFT,
        updatedById: user.id,
      });
      await this.trainingStatusHistoryRepository.save({
        trainingId: training.id,
        status: ListingStatus.DRAFT,
        createdById: user.id,
        remarks,
      });
    }
    return training;
  }

  async expirePastTrainings(data: SecretAuthDto) {
    if (data.appSecret !== this.appConfigService.secret) {
      throw new UnauthorizedException('Invalid request');
    }
    const process = await this.schedulerService.create(
      new SchedularProcess(
        SchedularProcessType.EXPIRE_UNSCHEDULED_ASSETS,
        'Updating Expired Trainings',
      ),
    );
    console.log(
      'Updating Expired Trainings - Process No:',
      process.processNumber,
    );
    const currentDate = getToday();
    let result;
    try {
      console.log('expirePastTrainings -> currentDate', currentDate);
      const expiredTrainings = (
        await this.trainingRepository.repo
          .createQueryBuilder('training')
          .addCommonTableExpression(
            `select t.id as training_id,
            case 
              WHEN sl.schedule_id IS NOT null then(s.start_date + sl.start_time)
              WHEN UPPER(t.date_range) IS NOT NULL THEN UPPER(t.date_range)
              ELSE '0001-01-01'
            END as dt 
          from trainings t  left join training_schedule s on t.id = s.training_id AND s.deleted_at is NULL
          left join training_custom_slots sl on s.id = sl.schedule_id AND sl.deleted_at is NULL`,
            'slot_max',
          )
          .select('training.id')
          .innerJoin('slot_max', 'sm', 'training.id = sm.training_id')
          .where('training.status = :status', {
            status: ListingStatus.PUBLISHED,
          })
          .groupBy('training.id')
          .having('MAX(sm.dt) < :currentDate', { currentDate })
          .getMany()
      ).map((exp) => exp.id);
      result = await this.trainingRepository.update(
        { id: In(expiredTrainings) },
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

  async clearSchedule(trainingId: string, user: AuthPayload) {
    const futureSchedules = await this.trainingScheduleRepository.findAll({
      where: { trainingId, startDate: MoreThanOrEqual(getToday()) },
      relations: { slotOptions: { priceOptions: true } },
    });
    const confirmedBookingSchedule =
      await this.bookingSerivice.getConfirmedBookings(
        futureSchedules.map((s) => s.id),
        AssetType.TRAINING,
      );
    if (confirmedBookingSchedule.length > 0) {
      const confirmedBookings = await (
        confirmedBookingSchedule as BookingTrainingSchedule[]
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
      await this.trainingRepository.update(
        { id: trainingId },
        {
          dateRange: null,
          status: ListingStatus.UNLISTED,
          updatedById: user.id,
        },
      );
      await this.trainingScheduleRepository.softRemoveList(futureSchedules);
      await this.trainingStatusHistoryRepository.save({
        trainingId,
        status: ListingStatus.UNLISTED,
        createdById: user.id,
        remarks: 'Schedule Reset',
      });
      return {
        deletedIds: futureSchedules.map((s) => s.id),
        message_: 'Schedule Reset Successfully, Training is Unlisted',
      };
    }
  }
}
