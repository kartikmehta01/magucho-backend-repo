import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectMapper } from '@automapper/nestjs';
import { ClassProperty } from 'src/common/types/common.type';
import { DeepPartial, IsNull, MoreThan, Not } from 'typeorm';
import {
  Category,
  Company,
  Product,
  ProductRatingAttribute,
  ProductReview,
  ProductReviewRating,
  ProductSchedule,
  ProductServiceLocation,
  ServiceLocation,
  ProductImage,
  ProductInfoSection,
  ProductDoc,
} from '../entities';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Mapper } from '@automapper/core';
import { ProductServiceInterface } from './interfaces/product.service.interface';
import {
  ProductImagesRepository,
  ProductInfoSectionsRepository,
  ProductRepository,
  ProductScheduleRepository,
  ProductWishlistRepository,
} from 'src/repositories';
import { ViewProductDetailsDto } from './dtos/view-product-details.dto';
import { CreateProductDto } from './dtos/create-product.dto';
import { Location } from 'src/common/dtos/location.dto';
import {
  PAGINATION,
  MESSAGE,
  DEFAULTS,
  SCHEMA_VALIDATIONS,
} from 'src/common/constants';
import { AssetActionType } from 'src/common/types/asset-action.type';
import { ProductDocsRepository } from 'src/repositories/product-doc.repository';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { AssetSortType } from 'src/common/types/asset-sort.type';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { ProductServiceLocationRepository } from 'src/repositories/product-service-location.repository';
import {
  ProductScheduleDto,
  ProductScheduleDto_,
} from './dtos/product-schedule.dto';
import { getfilterCondition } from 'src/common/helpers/string.helper';
import { ProductReviewRepository } from 'src/repositories/product-review.repository';
import { ProductRatingAttributeRepository } from 'src/repositories/product-rating-attribute.repository';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { CreateAssetRatingDto } from 'src/common/dtos/create-asset-rating.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { ViewAssetAttributeDto } from 'src/common/dtos/view-asset-attribute.dto';
import { ViewAssetReviewDetailsDto } from 'src/common/dtos/view-asset-review-details.dto';
import { ViewAssetReviewDto } from 'src/common/dtos/view-asset-review.dto';
import {
  CommissionDto,
  PriceOptionDto,
} from '../../common/dtos/price-option.dto';
import { ProductPriceOption } from './entities/product-price-option.entity';
import { ProductPriceOptionRepository } from 'src/repositories/product-price-options.repository';
import { Tables } from 'src/database/tables.enum';
import { Range } from 'pg-range';
import {
  ListingStatus,
  isStatusAllowedForRole,
  isStatusAllowedForUpdate,
} from 'src/common/types/listing-status';
import { Role } from 'src/common/types/role';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { FRONTEND_URL } from 'src/config/app/application.config';
import { PriceOption } from 'src/common/entities/price-option.entity';
import { AssetSharingDetailsDto } from 'src/common/dtos/asset-sharing-details.dto';
import { ProductReferral } from './entities/product-referral.entity';
import { ReferralSourceType } from 'src/common/types/referral-source.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { ProductReferralRepository } from 'src/repositories/product-referral.repository';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { AssetAverageRatingDto } from 'src/common/dtos/asset-average-rating.dto';
import { EmailHelper } from 'src/mails/email.helper';
import { UserService } from '../user/users.service';
import { checkRequired, isCompanyApproved } from 'src/common/utility';
import { AssetRefundRemarksDto } from 'src/common/dtos/asset-refund-remarks.dto';
import { AssetRefundPolicyDto } from 'src/common/dtos/asset-refund-policy.dto';
import { ProductRefundPolicy } from './entities/product-refund-policy.entity';
import { ProductRefundPolicyRepository } from 'src/repositories/product-refund-policy.repository';
import { AssetRefundDto } from 'src/common/dtos/asset-refund.dto';
import { ReviewType } from 'src/common/types/review.type';
import { AssetType } from 'src/common/types/asset.type';

@Injectable()
export class ProductService implements ProductServiceInterface {
  //FIXME: Change the inject Reposotory types to Abstract or Interface(in which case methods from abstract have to be
  //pulled up to Interface as well.)
  constructor(
    //@Inject('ProductRepositoryInterface')
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    public readonly productRepository: ProductRepository,
    private readonly productImagesRepository: ProductImagesRepository,
    private readonly productInfoSectionsRepository: ProductInfoSectionsRepository,
    private readonly productDocumentsRepository: ProductDocsRepository,
    private readonly productServiceLocationRepository: ProductServiceLocationRepository,
    private readonly productScheduleRepository: ProductScheduleRepository,
    private readonly productWishlistRepository: ProductWishlistRepository,
    private readonly productReviewRepository: ProductReviewRepository,
    private readonly productRatingAttributeRepository: ProductRatingAttributeRepository,
    private readonly productPriceOptionRepository: ProductPriceOptionRepository,
    private readonly productReferralRepository: ProductReferralRepository,
    private readonly productRefundPolicyRepository: ProductRefundPolicyRepository,

    @InjectMapper() private readonly productMapper: Mapper,
  ) {}
  async updateProduct(
    idOrSlug: string,
    data: CreateProductDto,
    user: AuthPayload,
  ): Promise<CreateProductDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const product = await this.productMapper.mapAsync(
      data,
      CreateProductDto,
      Product,
    );
    const existingProduct = await this.productRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
      select: { id: true, isApproved: true, status: true },
    });

    if (data.images) {
      const upsertList = data.images.filter(
        (item) =>
          item.actionType === AssetActionType.CREATE ||
          item.actionType === AssetActionType.UPDATE,
      );

      const deleteList = data.images.filter(
        (item) => item.actionType === AssetActionType.DELETE,
      );

      let productImagesToUpsert = await this.productMapper.mapArrayAsync(
        upsertList,
        CreateImageDto,
        ProductImage,
      );
      productImagesToUpsert = productImagesToUpsert.map((image) => ({
        ...image,
        productId: existingProduct.id,
      }));

      let productImagesToDelete = await this.productMapper.mapArrayAsync(
        deleteList,
        CreateImageDto,
        ProductImage,
      );

      const [deletedImages, updatedImages] = await Promise.all([
        this.productImagesRepository.softRemoveList(productImagesToDelete),
        this.productImagesRepository.saveMultipleWithAudit(
          productImagesToUpsert,
          user.id,
        ),
      ]);
    }
    const {
      companyId,
      images: productImages,
      ...updates
    }: DeepPartial<Product> = Object.keys(product).reduce((result, key) => {
      if (product[key] || data[key]) {
        result[key] = product[key];
      }
      return result;
    }, {});
    if (
      existingProduct.isApproved ||
      existingProduct.status === ListingStatus.REVIEW_REQUESTED
    ) {
      updates.isApproved = false;
      updates.status = ListingStatus.DRAFT;
    }
    if (data.locations) {
      await this.productServiceLocationRepository.repo
        .createQueryBuilder()
        .softDelete()
        .from(ProductServiceLocation)
        .where('productId = :id', { id: existingProduct.id })
        .andWhere('serviceLocationId NOT IN (:...newIds)', {
          newIds: data.locations,
        })
        .execute();

      const queryBuilder =
        this.productServiceLocationRepository.repo.createQueryBuilder();
      queryBuilder
        .insert()
        .into(ProductServiceLocation)
        .values(
          data.locations.map((serviceLocationId) => ({
            productId: existingProduct.id,
            serviceLocationId: serviceLocationId,
            deletedAt: null, // Set deleted_at to null for existing combinations
          })),
        )
        .onConflict(
          `("product_id", "service_location_id") DO UPDATE SET "deleted_at" = excluded."deleted_at"`,
        )
        .execute();
    }

    const resp = await this.productRepository.update(existingProduct.id, {
      ...updates,
      updatedById: user.id,
    });
    return this.productMapper.mapAsync(
      { ...updates },
      Product,
      CreateProductDto,
    );
  }

  //TODO:Revisit this - the location dto is different from productImages, docs, infosections
  //as it is saved in column. this has caused some inconsistency in how frontend needs to construct
  // the request dtos.
  async updateProductLocationsList(
    idOrSlug,
    data: Location[],
    user: AuthPayload,
  ): Promise<Location[]> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    if (!data || data.length === 0) {
      // Handle the case where data is null or empty as needed.
      return [];
    }
    const product = await this.productRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
      select: { id: true, isApproved: true, status: true },
    });
    const updates: DeepPartial<Product> = {
      locationList: data,
      updatedById: user.id,
    };

    if (product.isApproved) {
      updates.status = ListingStatus.DRAFT;
      updates.isApproved = false;
    }
    await this.productRepository.update(product.id, updates);

    return data;
  }

  async upsertProductDocs(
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
    const product = await this.setAutoDraftOnUpdate(idOrSlug, user);

    const upsertList = data.filter(
      (item) =>
        item.actionType === AssetActionType.CREATE ||
        item.actionType === AssetActionType.UPDATE,
    );

    const deleteList = data.filter(
      (item) => item.actionType === AssetActionType.DELETE,
    );

    let productDocsToUpsert = await this.productMapper.mapArrayAsync(
      upsertList,
      AssetDocDto,
      ProductDoc,
    );

    productDocsToUpsert = productDocsToUpsert.map((doc) => ({
      ...doc,
      productId: product.id,
    }));

    const productDocsToDelete = await this.productMapper.mapArrayAsync(
      deleteList,
      AssetDocDto,
      ProductDoc,
    );

    await Promise.all([
      this.productDocumentsRepository.softRemoveList(productDocsToDelete),
      this.productDocumentsRepository.saveMultipleWithAudit(
        productDocsToUpsert,
        user.id,
      ),
    ]);

    const latestProductDocs = await this.productDocumentsRepository.findAll({
      where: {
        productId: product.id,
      },
    });

    return this.productMapper.mapArrayAsync(
      latestProductDocs,
      ProductDoc,
      AssetDocDto,
    );
  }

  async upsertProductInfoSections(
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
    const product = await this.setAutoDraftOnUpdate(idOrSlug, user);
    const creatList = data.filter(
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
      await this.productInfoSectionsRepository.repo.count({
        where: { productId: product.id },
      });

    if (
      existingSectionCount + creatList.length - deleteList.length >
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

    let productInfoSectionsToUpsert = await this.productMapper.mapArrayAsync(
      upsertList,
      AssetInfoSectionDto,
      ProductInfoSection,
    );

    productInfoSectionsToUpsert = productInfoSectionsToUpsert.map(
      (section) => ({
        ...section,
        productId: product.id,
      }),
    );
    const productInfoSectionsToDelete = await this.productMapper.mapArrayAsync(
      deleteList,
      AssetInfoSectionDto,
      ProductInfoSection,
    );

    await Promise.all([
      this.productInfoSectionsRepository.softRemoveList(
        productInfoSectionsToDelete,
      ),
      this.productInfoSectionsRepository.saveMultipleWithAudit(
        productInfoSectionsToUpsert,
        user.id,
      ),
    ]);

    const latestProductInfoSections =
      await this.productInfoSectionsRepository.findAll({
        where: {
          productId: product.id,
        },
      });

    return this.productMapper.mapArrayAsync(
      latestProductInfoSections,
      ProductInfoSection,
      AssetInfoSectionDto,
    );
  }

  async findProductBySlug(
    slug: string,
    user: AuthPayload,
  ): Promise<ViewProductDetailsDto> {
    const filterCondition = getfilterCondition(slug);
    if (!user?.active_role || user?.active_role === Role.CUSTOMER) {
      filterCondition.status = ListingStatus.PUBLISHED;
    }
    const builder = this.productRepository.advanceFilterBuilder({
      where: filterCondition,
      relations: {
        images: true,
        productInfoSections: true,
        productServiceLocations: [
          'id',
          'serviceLocationId',
        ] as ClassProperty<ProductServiceLocation>,
        'productServiceLocations.serviceLocation': [
          'id',
          'name',
          'slug',
          'address',
          'lat',
          'long',
        ] as ClassProperty<ServiceLocation>,
        documents: true,
        company: [
          'displayName',
          'description',
          'logo',
          'slug',
        ] as ClassProperty<Company>,
        priceOptions: [
          'price',
          'isDefault',
          'name',
        ] as ClassProperty<PriceOption>,
        category: ['name', 'slug'] as ClassProperty<Category>,
      },
    });
    if (user?.id) {
      builder
        .leftJoinAndSelect(
          'al.wishlist',
          'wishlist',
          'wishlist.productId=al.id AND wishlist.userId =:userId',
          { userId: user.id },
        )
        .leftJoinAndSelect(
          'al.productReferrals',
          'referral',
          'referral.email=:email',
          { email: user.email },
        );
    }
    const product = await builder.getOne();
    if (!product) {
      throw new BadRequestException('Product Not Found');
    }
    return this.productMapper.mapAsync(product, Product, ViewProductDetailsDto);
  }

  // TODO - to do this in transaction scope - Atomically.
  public async addProduct(
    data: CreateProductDto,
    user: AuthPayload,
  ): Promise<ViewProductDetailsDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const product = this.productMapper.map(data, CreateProductDto, Product);
    product.companyId = user.active_companyId;
    // try/catch???
    if (data.images && data.images.length > 0) {
      const productImages = data.images.map((img) => {
        const productImg = this.productMapper.map(
          img,
          CreateImageDto,
          ProductImage,
        );
        return productImg;
      });

      product.images =
        await this.productImagesRepository.createMultipleWithAudit(
          productImages,
          user.id,
        );
    } else {
      // throw error for required images - this should be validated by Joi already
      // before it gets here.
    }
    product.productServiceLocations = data.locations.map((locationId) => {
      const productServiceLocation = new ProductServiceLocation();
      productServiceLocation.serviceLocationId = locationId;
      return productServiceLocation;
    });
    product.priceOptions = [
      {
        name: DEFAULTS.PRICE_OPTION_NAME,
        description: DEFAULTS.PRICE_OPTION_NAME,
        price: data.basePrice,
        isDefault: true,
        createdById: user.id,
      } as ProductPriceOption,
    ];
    const createdProduct = await this.productRepository.saveWithAudit(
      product,
      user.id,
    );

    return this.productMapper.mapAsync(
      createdProduct,
      Product,
      ViewProductDetailsDto,
    );
  }

  async findProducts(
    assetFilter: AssetFilterDto,
    userId: string,
  ): Promise<PaginatedResponse<ViewAssetListingDto>> {
    const filter = new BaseFilterDto<Product>();

    //FIXME: map assetfilter to filter to make things work
    filter.search = assetFilter.search;
    filter.limit = assetFilter.pageSize;
    filter.page = assetFilter.page;
    filter.searchColumns = ['name', 'description', 'shortDescription'];
    filter.relations = {
      images: true,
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
        filter.sort = [{ name: 'ASC' }];
        break;
      case AssetSortType.NAME_DESCENDING:
        filter.sort = [{ name: 'DESC' }];
        break;
      case AssetSortType.PRICE_HIGH_TO_LOW:
        filter.sort = [{ basePrice: 'DESC' }];
        break;
      case AssetSortType.PRICE_LOW_TO_HIGH:
        filter.sort = [{ basePrice: 'ASC' }];
        break;
      case AssetSortType.NEWEST_ARRIVAL:
        filter.sort = [{ createdAt: 'DESC' }];
        break;
      default:
        filter.sort = [{ displayPriority: 'DESC' }];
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
      filter.where['basePrice$gte'] = assetFilter.minPrice;
    }
    if (assetFilter.maxPrice) {
      filter.where['basePrice$lte'] = assetFilter.maxPrice;
    }
    if (assetFilter.companyId) {
      filter.where['Company.Id'] = assetFilter.companyId;
    }
    if (assetFilter.status) {
      filter.where['status'] = assetFilter.status;
    }

    const builder = this.productRepository.advanceFilterBuilder(filter);
    if (userId) {
      builder.leftJoinAndSelect(
        'al.wishlist',
        'wishlist',
        'wishlist.productId=al.id AND wishlist.userId =:userId',
        { userId: userId },
      );
    }
    if (assetFilter.serviceLocation) {
      builder
        .leftJoinAndSelect(
          'al.productServiceLocations',
          'productServiceLocation',
        )
        .innerJoinAndSelect(
          'productServiceLocation.serviceLocation',
          'serviceLocation',
          'serviceLocation.slug=:locationSlug',
          { locationSlug: assetFilter.serviceLocation },
        );
    }

    const totalCount = await builder.getCount();
    const products = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.productMapper.mapArrayAsync(
        products,
        Product,
        ViewAssetListingDto,
      ),
    };
  }
  //FIXME:Add check for Admin( with no company id)
  async removeProduct(id: string, user: AuthPayload): Promise<DeleteResponse> {
    const product = await this.productRepository.findOneOrThrowError({
      where: {
        id,
        companyId: user.active_companyId,
      },
      relations: {
        images: true,
        documents: true,
        productInfoSections: true,
        productServiceLocations: true,
        schedule: true,
        priceOptions: true,
        productReferrals: true,
        wishlist: true,
      },
    });

    const deletedProduct = await this.productRepository.softRemove(product);

    return { deletedId: deletedProduct.id };
  }

  async updateProductSchedule(
    productId: string,
    data: ProductScheduleDto[],
    createdByUserId: string,
  ): Promise<ProductScheduleDto[]> {
    if (!data || data.length === 0) {
      // Handle the case where data is null or empty as needed.
      return [];
    }
    const scheduleToUpsert = data.map((schedule) => {
      const productSchedule = this.productMapper.map(
        schedule,
        ProductScheduleDto,
        ProductSchedule,
      );
      productSchedule.productId = productId;
      productSchedule.createdById = createdByUserId;
      return productSchedule;
    });
    const queryBuilder =
      this.productScheduleRepository.repo.createQueryBuilder();
    const result = await queryBuilder
      .insert()
      .into(ProductSchedule)
      .values(scheduleToUpsert)
      .orUpdate(
        ['add_on_price', 'booked_quantity', 'status'],
        ['product_id', 'date'],
        {
          skipUpdateIfNoValuesChanged: true,
          upsertType: 'on-duplicate-key-update',
        },
      )
      .execute();
    return data;
  }

  async updateProductPricing(
    productId: string,
    data: PriceOptionDto[],
    createdByUserId: string,
  ): Promise<PriceOptionDto[]> {
    if (!data || data.length === 0) {
      // Handle the case where data is null or empty as needed.
      return [];
    }
    const optionsToUpsert = data.map((option) => {
      const priceOption = this.productMapper.map(
        option,
        PriceOptionDto,
        ProductPriceOption,
      );
      priceOption.productId = productId;
      priceOption.createdById = createdByUserId;
      return priceOption;
    });
    const queryBuilder =
      this.productPriceOptionRepository.repo.createQueryBuilder();
    const result = await queryBuilder
      .insert()
      .into(ProductPriceOption)
      .values(optionsToUpsert)
      .orUpdate(
        ['description', 'price', 'is_default'],
        ['product_id', 'name'],
        {
          skipUpdateIfNoValuesChanged: true,
          upsertType: 'on-duplicate-key-update',
        },
      )
      .execute();
    return data;
  }

  async getProductSchedule(
    productId: string,
  ): Promise<PaginatedResponse<ProductScheduleDto>> {
    const schedule = await this.productScheduleRepository.findAll({
      where: { product: getfilterCondition(productId) },
      relations: ['product', 'priceOptions'],
      order: { date: 'ASC' },
    });
    const data = await this.productMapper.mapArrayAsync(
      schedule,
      ProductSchedule,
      ProductScheduleDto,
    );
    return {
      totalCount: data.length,
      rows: data,
    };
  }
  async addProductToWishlist(slug: string, createdByUserId: string) {
    //TODO: Optimize query
    const [selectQuery, params] = this.productRepository.repo
      .createQueryBuilder('product')
      .select('product.id', 'productId')
      .addSelect(':userId', 'userId')
      .where('slug = :slug', { slug: slug })
      .setParameter('userId', createdByUserId)
      .getQueryAndParameters();

    const wishlist = await this.productWishlistRepository.repo.query(
      `INSERT INTO product_wishlist (product_id,user_id) ${selectQuery}`,
      params,
    );
    return MESSAGE.WISHLIST_SUCCESS;
  }

  async removeProductFromWishlist(slug: string, createdByUserId: string) {
    //TODO: Optimize query
    const [selectQuery, params] = this.productRepository.repo
      .createQueryBuilder('product')
      .select('product.id', 'productId')
      .where('slug = :slug', { slug: slug })
      .getQueryAndParameters();

    const delteResult = await this.productWishlistRepository.repo.query(
      `DELETE FROM product_wishlist where product_id = (${selectQuery}) AND user_id = '${createdByUserId}'`,
      params,
    );

    return MESSAGE.WISHLIST_REMOVE;
  }

  async getProductRatingAttributes() {
    const ratingAttributes =
      await this.productRatingAttributeRepository.findAll();
    // return ratingAttributes;

    const mappedRatingAttributes = await this.productMapper.mapArrayAsync(
      ratingAttributes,
      ProductRatingAttribute,
      ViewAssetAttributeDto,
    );

    const totalCount = mappedRatingAttributes.length;
    return {
      totalCount,
      rows: mappedRatingAttributes,
    };
  }

  async addProductRatingAttribute(
    productAttributeDto: CreateAssetAttributeDto,
    userId: string,
  ) {
    const mappedProductAttribute = this.productMapper.map(
      productAttributeDto,
      CreateAssetAttributeDto,
      ProductRatingAttribute,
    );

    const productAttribute =
      await this.productRatingAttributeRepository.saveWithAudit(
        {
          name: mappedProductAttribute.name,
          label: mappedProductAttribute.label,
          createdById: userId,
        },
        userId,
      );

    return productAttributeDto;
  }

  async removeProductRatingAttribute(
    attributeId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const attribute =
      await this.productRatingAttributeRepository.findOneOrThrowError({
        where: {
          id: attributeId,
        },
        relations: {
          attributeRatings: true,
        },
      });

    if (!attribute) {
      throw new BadRequestException('Attribute not found');
    }

    const deletedAttribute =
      await this.productRatingAttributeRepository.softRemoveWithAudit(
        attribute,
        removedByUserId,
      );

    return { deletedId: deletedAttribute.id };
  }

  async getProductRatings(productId: string) {
    const ratings = await this.productRatingAttributeRepository.repo
      .createQueryBuilder('ratingAttribute')
      .where('attributeStats.productId=:productId', { productId })
      .orWhere('attributeStats.productId IS NULL', { productId })
      .leftJoinAndSelect('ratingAttribute.attributeStats', 'attributeStats')
      .getMany();

    const mappedRatings = await this.productMapper.mapArrayAsync(
      ratings,
      ProductRatingAttribute,
      AssetAverageRatingDto,
    );

    const totalCount = mappedRatings.length;
    return {
      totalCount,
      rows: mappedRatings,
    };
  }

  async getProductReviews(
    filter: PaginationFilterDto,
    productId: string,
  ): Promise<PaginatedResponse<ViewAssetReviewDetailsDto>> {
    const page = filter.page ?? PAGINATION.PAGE;
    const pageSize = filter.pageSize ?? PAGINATION.LIMIT;

    const [reviews, totalCount] =
      await this.productReviewRepository.repo.findAndCount({
        where: {
          productId: productId,
          // review: Not(IsNull()),
        },
        relations: {
          user: true,
          productRatings: {
            ratingAttribute: true,
          },
        },
        select: {
          user: {
            firstName: true,
            lastName: true,
            profilePic: {
              publicUrl: true,
            },
          },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      });
    // return reviews;

    const mappedReviews = await this.productMapper.mapArrayAsync(
      reviews,
      ProductReview,
      ViewAssetReviewDto,
    );

    return {
      totalCount,
      page: page,
      limit: pageSize,
      rows: mappedReviews,
    };
  }

  //TODO: change according to booking
  async addProductReview(
    reviewData: CreateAssetReviewDto,
    userId: string,
    productId: string,
  ) {
    // reviewData.userId = userId;
    // reviewData.productId = productId;

    const productReview = this.productMapper.map(
      reviewData,
      CreateAssetReviewDto,
      ProductReview,
    );

    // try/catch???
    if (reviewData.ratings && reviewData.ratings.length > 0) {
      const productRatings = reviewData.ratings.map((rating) => {
        const productRating = this.productMapper.map(
          rating,
          CreateAssetRatingDto,
          ProductReviewRating,
        );
        return productRating;
      });

      productReview.productRatings = productRatings;
    } else {
      // throw error for required ratings - this should be validated by Joi already
      // before it gets here.
    }

    productReview.userId = userId;
    productReview.productId = productId;

    // Create Feedback
    if (reviewData.feedback) {
      const feedback = new ProductReview();
      feedback.userId = userId;
      feedback.productId = productId;
      // feedback.bookingId = booking.id;
      feedback.review = reviewData.feedback;
      feedback.reviewType = ReviewType.FEEDBACK;
      feedback.createdById = userId;

      productReview.childReviews = [feedback];
    }

    const createdProductReview =
      await this.productReviewRepository.saveWithAudit(productReview, userId);

    // return createdProductReview;

    return reviewData;
  }

  async removeProductReview(
    reviewId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const review = await this.productReviewRepository.findOneOrThrowError({
      where: {
        id: reviewId,
      },
      relations: {
        productRatings: true,
      },
    });

    const deletedReview =
      await this.productReviewRepository.softRemoveWithAudit(
        review,
        removedByUserId,
      );

    return { deletedId: deletedReview.id };
  }

  async getProductReviewDetails(
    productId: string,
    userId: string,
  ): Promise<ViewAssetReviewDetailsDto> {
    const review = await this.productReviewRepository.findOneOrThrowError({
      where: {
        productId: productId,
        userId: userId,
      },
      relations: {
        productRatings: {
          ratingAttribute: true,
        },
      },
    });
    // return review;

    const mappedReview = await this.productMapper.mapAsync(
      review,
      ProductReview,
      ViewAssetReviewDetailsDto,
    );

    return mappedReview;
  }

  async createPriceOption(
    idOrSlug: string,
    option: PriceOptionDto,
    user: AuthPayload,
  ): Promise<PriceOptionDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const product = await this.productRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
    });
    if (
      option.price < product.minimumPrice ||
      option.price > product.maximumPrice
    ) {
      throw new BadRequestException(
        `Price should be between ${product.minimumPrice} and ${product.maximumPrice}`,
      );
    }
    const priceOption = await this.productMapper.map(
      option,
      PriceOptionDto,
      ProductPriceOption,
    );
    priceOption.productId = product.id;
    priceOption.createdById = user.id;
    if (option.isDefault) {
      await this.productPriceOptionRepository.repo
        .createQueryBuilder()
        .update(ProductPriceOption)
        .set({ isDefault: false })
        .where('product_id = :pid', { pid: priceOption.productId })
        .andWhere('is_default = true')
        .andWhere('deleted_at is NULL')
        .execute();
    }

    const createdOption = await this.productPriceOptionRepository.repo
      .createQueryBuilder()
      .insert()
      .into(ProductPriceOption)
      .values(priceOption)
      .orUpdate(
        ['deleted_at', 'is_default', 'description', 'price', 'updated_at'],
        ['product_id', 'name'],
        {
          skipUpdateIfNoValuesChanged: true,
          upsertType: 'on-duplicate-key-update',
        },
      )
      .returning(['id'])
      .execute();
    option.id = createdOption.raw[0].id;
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
    const updates: DeepPartial<ProductPriceOption> = {
      ...option,
      updatedById: user.id,
    };
    const priceOption =
      await this.productPriceOptionRepository.findOneOrThrowError({
        where: {
          id: optionId,
        },
        relations: { product: true },
        select: {
          id: true,
          productId: true,
          product: { id: true, minimumPrice: true, maximumPrice: true },
        },
      });
    if (
      option.price &&
      (option.price < priceOption.product.minimumPrice ||
        option.price > priceOption.product.maximumPrice)
    ) {
      throw new BadRequestException(
        `Price should be between ${priceOption.product.minimumPrice} and ${priceOption.product.maximumPrice}`,
      );
    }
    if (option.isDefault) {
      await this.productPriceOptionRepository.repo
        .createQueryBuilder()
        .update(ProductPriceOption)
        .set({ isDefault: false })
        .where('product_id = :pid', { pid: priceOption.productId })
        .andWhere('id != :id', { id: optionId })
        .andWhere('is_default = true')
        .andWhere('deleted_at is NULL')
        .execute();
    }
    const updatedOption = await this.productPriceOptionRepository.update(
      optionId,
      updates,
    );

    return this.productMapper.mapAsync(
      updates,
      ProductPriceOption,
      PriceOptionDto,
    );
  }

  async getPriceOptions(productId: string): Promise<PriceOptionDto[]> {
    const options = await this.productPriceOptionRepository.findAll({
      where: { productId: productId },
      order: { updatedAt: 'DESC' },
    });
    return this.productMapper.mapArrayAsync(
      options,
      ProductPriceOption,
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
    const option = await this.productPriceOptionRepository.findOneOrThrowError({
      where: {
        id,
      },
    });
    if (option.isDefault) {
      throw new BadRequestException('Default option cannot be deleted');
    }

    const deletedOption =
      await this.productPriceOptionRepository.softRemoveWithAudit(
        { id, createdById: user.id },
        user.id,
      );

    return { deletedId: deletedOption.id };
  }

  async getSchedule(idOrSlug: string): Promise<ProductScheduleDto_> {
    const product = await this.productRepository.findOne({
      where: getfilterCondition(idOrSlug),
      relations: { schedule: { priceOptions: { priceOption: true } } },
      select: ['dateRange', 'schedule', 'id'],
    });
    const result = new ProductScheduleDto_();
    result.startDate = product.dateRange?.begin ?? null;
    result.endDate = product.dateRange?.end ?? null;
    result.days = await this.productMapper.mapArrayAsync(
      product.schedule,
      ProductSchedule,
      ProductScheduleDto,
    );
    return result;
  }

  async setSchedule(
    id: string,
    schedule: ProductScheduleDto_,
    updatedById: string,
  ): Promise<ProductScheduleDto_> {
    const dateRange = new Range<Date>(schedule.startDate, schedule.endDate);
    await this.productRepository.update({ id }, { dateRange, updatedById });
    return schedule;
  }

  async updateProductStatus(
    idOrSlug: string,
    status: ListingStatus,
    user: AuthPayload,
  ): Promise<string> {
    if (!isStatusAllowedForRole(user.active_role, status)) {
      throw new UnauthorizedException(
        'You are not authorized to perform this action',
      );
    }
    const product = await this.productRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
      select: {
        id: true,
        name: true,
        status: true,
        companyId: true,
        commission: true,
        minimumPrice: true,
        maximumPrice: true,
        isApproved: true,
      },
    });
    if (!product) {
      throw new BadRequestException('Product Not Found');
    }

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      product.companyId,
    );

    if (
      !isStatusAllowedForUpdate(product.status, status) ||
      (status === ListingStatus.PUBLISHED && !product.isApproved)
    ) {
      throw new BadRequestException(`Update to ${status} not allowed.`);
    }
    const updates: DeepPartial<Product> = { status, updatedById: user.id };
    if (status === ListingStatus.APPROVED) {
      const validation = checkRequired<Product>(product, [
        'commission',
        'minimumPrice',
        'maximumPrice',
      ]);
      if (!validation.isValid) {
        throw new BadRequestException(validation.error);
      }
      updates.isApproved = true;
    } else if (status === ListingStatus.DRAFT) {
      updates.isApproved = false;
    }

    await this.productRepository.update({ id: product.id }, updates);
    if (status !== ListingStatus.DRAFT) {
      await EmailHelper.getInstance().sendUpdateAssetStatusMail(
        status,
        user.active_role,
        'product',
        vendorEmail,
        product.name,
      );
    }

    return `Product status successfully update to ${status}`;
  }

  private completeReferralUrl(slug: string, referralCode: string) {
    return FRONTEND_URL + '/product/' + slug + '?ref=' + referralCode;
  }

  async getSharingDetails(idOrSlug: string): Promise<AssetSharingDetailsDto> {
    const product = await this.productRepository.findOneOrThrowError({
      where: getfilterCondition(idOrSlug),
    });
    if (!product) {
      throw new BadRequestException('Asset Not Found');
    }

    const completeUrl = this.completeReferralUrl(
      product.slug,
      product.referralCode,
    );

    return {
      isRequestOnly: product.isRequestOnly,
      referralUrl: product.isRequestOnly ? completeUrl : null,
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
    if (record.isRequestOnly) {
      const product = await this.productRepository.findOneOrThrowError({
        where: getfilterCondition(idOrSlug),
      });

      if (record.whitelistedEmails.length > 0) {
        const productReferrals = record.whitelistedEmails.map((email) => {
          let referral = new ProductReferral();
          referral.productId = product.id;
          referral.email = email;
          referral.source = ReferralSourceType.WHITELIST;
          referral.requestStatus = ReferralRequestStatus.APPROVED;
          referral.createdById = user.id;
          return referral;
        });

        const createdProductReferrals =
          await this.productReferralRepository.repo.upsert(productReferrals, [
            'email',
            'productId',
          ]);

        // Send email to all whitelisted emails --> Not Sending Now
      }

      if (product.isRequestOnly) {
        return {
          isRequestOnly: product.isRequestOnly,
          referralUrl: this.completeReferralUrl(
            product.slug,
            product.referralCode,
          ),
        };
      } else if (product.referralCode) {
        await this.productRepository.update(getfilterCondition(idOrSlug), {
          isRequestOnly: true,
          updatedById: user.id,
        });

        const completeUrl = this.completeReferralUrl(
          product.slug,
          product.referralCode,
        );

        return { isRequestOnly: true, referralUrl: completeUrl };
      }

      const generatedCode = Date.now().toString();
      await this.productRepository.update(getfilterCondition(idOrSlug), {
        isRequestOnly: true,
        referralCode: generatedCode,
        updatedById: user.id,
      });

      const completeUrl = this.completeReferralUrl(product.slug, generatedCode);

      return { isRequestOnly: true, referralUrl: completeUrl };
    } else {
      await this.productRepository.update(getfilterCondition(idOrSlug), {
        isRequestOnly: false,
        updatedById: user.id,
      });
      return { isRequestOnly: false, referralUrl: null };
    }
  }

  async addProductReferralRequest(
    referralData: AssetReferralDto,
    user: AuthPayload,
    productId: string,
  ) {
    // referralData.userId = userId;
    // referralData.productId = assetId;

    const product = await this.productRepository.findOneOrThrowError({
      where: { id: productId },
      select: {
        name: true,
        isRequestOnly: true,
        referralCode: true,
        companyId: true,
      },
    });

    // If Source is referral then check the referral Code
    if (referralData.source === ReferralSourceType.REFERRAL) {
      if (!product.isRequestOnly) {
        throw new BadRequestException(MESSAGE.INVALID_REFERRAL_REQUEST);
      }
      if (product.referralCode !== referralData.referralCode) {
        throw new BadRequestException(MESSAGE.INVALID_DATA);
      }
    }

    const productReferral = this.productMapper.map(
      referralData,
      AssetReferralDto,
      ProductReferral,
    );

    productReferral.userId = user.id;
    productReferral.productId = productId;
    productReferral.email = user.email;
    productReferral.createdById = user.id;
    productReferral.deletedAt = null;

    const createdProductReferral =
      await this.productReferralRepository.repo.upsert(productReferral, [
        'email',
        'productId',
      ]);

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      product.companyId,
    );

    await EmailHelper.getInstance().sendReferralRequestStatusMail(
      'REFERRAL_REQUESTED',
      AssetType.PRODUCT,
      vendorEmail,
      product.name,
      user.email,
      Role.VENDOR,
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

    const updates: DeepPartial<Product> = {
      refundRemarks: data.refundRemarks,
      updatedById: user.id,
    };

    await this.productRepository.update(getfilterCondition(idOrSlug), updates);

    return data;
  }

  async getRefundPolicy(idOrSlug: string): Promise<AssetRefundDto> {
    const product = await this.productRepository.findOne({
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

    const refundPolicy = this.productMapper.map(
      product,
      Product,
      AssetRefundDto,
    );

    return refundPolicy;
  }

  async addRefundPolicy(
    id: string,
    data: AssetRefundPolicyDto,
    user: AuthPayload,
  ): Promise<AssetRefundPolicyDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    // check validation

    const allPolicies = await this.productRefundPolicyRepository.findAll({
      where: { productId: id },
      select: { value: true, days: true, hours: true, order: true },
      order: { order: 'ASC' },
    });

    if (allPolicies.length !== data.order - 1) {
      throw new BadRequestException('This is not next order in sequence');
    }

    const lastPolicy = allPolicies[allPolicies.length - 1];
    if (
      lastPolicy &&
      (data.value >= lastPolicy.value ||
        data.days > lastPolicy.days ||
        (data.days === lastPolicy.days && data.hours >= lastPolicy.hours))
    ) {
      throw new BadRequestException(
        'Current policy value and time should be less than previous policy',
      );
    }

    // if valid then save
    const productRefundPolicy = this.productMapper.map(
      data,
      AssetRefundPolicyDto,
      ProductRefundPolicy,
    );
    productRefundPolicy.productId = id;

    const createdProductRefundPolicy =
      await this.productRefundPolicyRepository.saveWithAudit(
        productRefundPolicy,
        user.id,
      );

    // set isRefundable to true if first policy is added
    if (data.order === 1) {
      await this.productRepository.update(id, {
        isRefundable: true,
        updatedById: user.id,
      });
    }

    return data;
  }

  async updateRefundPolicy(
    id: string,
    data: AssetRefundPolicyDto,
    user: AuthPayload,
  ): Promise<AssetRefundPolicyDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const maxPolicyOrder = SCHEMA_VALIDATIONS.ASSET_REFUND_POLICY.ORDER.DTO.MAX;

    // check validation
    const currentPolicy =
      await this.productRefundPolicyRepository.findOneOrThrowError({
        where: {
          id,
        },
        select: {
          value: true,
          days: true,
          hours: true,
          order: true,
          productId: true,
        },
      });

    data.days = data.days ?? currentPolicy.days;
    data.hours = data.hours ?? currentPolicy.hours;
    data.value = data.value ?? currentPolicy.value;

    const allPolicies = await this.productRefundPolicyRepository.findAll({
      where: { productId: currentPolicy.productId },
      select: { value: true, days: true, hours: true, order: true },
    });

    // if current policy is not last then check with next policy
    if (currentPolicy.order !== maxPolicyOrder) {
      const nextPolicy = allPolicies.find(
        (policy) => policy.order === currentPolicy.order + 1,
      );
      if (
        nextPolicy &&
        (data.value <= nextPolicy.value ||
          data.days < nextPolicy.days ||
          (data.days === nextPolicy.days && data.hours <= nextPolicy.hours))
      ) {
        throw new BadRequestException(
          'Current policy value and time should be greater than next policy',
        );
      }
    }

    // if current policy is not first then check with previous policy
    if (currentPolicy.order !== 1) {
      const previousPolicy = allPolicies.find(
        (policy) => policy.order === currentPolicy.order - 1,
      );
      if (
        data.value >= previousPolicy.value ||
        data.days > previousPolicy.days ||
        (data.days === previousPolicy.days &&
          data.hours >= previousPolicy.hours)
      ) {
        throw new BadRequestException(
          'Current policy value and time should be less than previous policy',
        );
      }
    }

    const updates: DeepPartial<ProductRefundPolicy> = {
      ...data,
      updatedById: user.id,
    };

    const productRefundPolicy = await this.productRefundPolicyRepository.update(
      id,
      updates,
    );

    return data;
  }

  async removeRefundPolicy(
    id: string,
    user: AuthPayload,
  ): Promise<DeleteResponse> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const policy = await this.productRefundPolicyRepository.findOneOrThrowError(
      {
        where: {
          id,
        },
      },
    );

    // find count of policies
    const policyCount = await this.productRefundPolicyRepository.repo.count({
      where: { productId: policy.productId },
    });

    // delete policy
    const deletedPolicy =
      await this.productRefundPolicyRepository.softRemoveWithAudit(
        policy,
        user.id,
      );

    // decrement order of all policies after deleted policy
    await this.productRefundPolicyRepository.repo.decrement(
      { productId: policy.productId, order: MoreThan(policy.order) },
      'order',
      1,
    );

    // set isRefundable to false if last policy is deleted
    if (policyCount === 1) {
      await this.productRepository.update(policy.productId, {
        isRefundable: false,
        updatedById: user.id,
      });
    }

    return { deletedId: deletedPolicy.id };
  }

  async setDateSchedule(
    id: string,
    scheduleDto: ProductScheduleDto,
    user: AuthPayload,
  ): Promise<ProductScheduleDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    //TODO:Add min and max price check
    const schedule = await this.productMapper.mapAsync(
      scheduleDto,
      ProductScheduleDto,
      ProductSchedule,
    );
    schedule.productId = id;
    if (scheduleDto.priceOptions) {
      schedule.priceOptions.forEach((priceOption) => {
        priceOption.createdById = user.id;
      });
    }

    const result = await this.productScheduleRepository.saveWithAudit(
      schedule,
      user.id,
    );
    return await this.productMapper.mapAsync(
      result,
      ProductSchedule,
      ProductScheduleDto,
    );
  }

  async getDateSchedule(id: string): Promise<ProductScheduleDto> {
    const schedule = await this.productScheduleRepository.findOneOrThrowError({
      where: { id },
      relations: { priceOptions: { priceOption: true } },
      select: {
        id: true,
        date: true,
        status: true,
        bookedQuantity: true,
        priceOptions: {
          id: true,
          priceOptionId: true,
          price: true,
          priceOption: { name: true },
        },
      },
    });
    return await this.productMapper.mapAsync(
      schedule,
      ProductSchedule,
      ProductScheduleDto,
    );
  }

  async updateDateSchedule(
    id: string,
    scheduleDto: ProductScheduleDto,
    user: AuthPayload,
  ): Promise<ProductScheduleDto> {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    //TODO:Add min and max price check, start and end date check
    const schedule = await this.productMapper.mapAsync(
      scheduleDto,
      ProductScheduleDto,
      ProductSchedule,
    );
    schedule.id = id;
    schedule.updatedById = user.id;
    if (scheduleDto.priceOptions) {
      schedule.priceOptions.forEach((priceOption) => {
        if (priceOption.id) {
          priceOption.updatedById = user.id;
        } else {
          priceOption.scheduleId = id;
          priceOption.createdById = user.id;
        }
      });
    }
    const result = await this.productScheduleRepository.save(schedule);
    return await this.productMapper.mapAsync(
      result,
      ProductSchedule,
      ProductScheduleDto,
    );
  }

  async setCommission(
    id: string,
    data: CommissionDto,
    userId,
  ): Promise<CommissionDto> {
    //TODO:Add min and max price check
    const product = await this.productRepository.findOneOrThrowError({
      where: { id },
      select: { basePrice: true },
    });
    if (
      (data.minPrice && data.minPrice > product.basePrice) ||
      (data.maxPrice && data.maxPrice < product.basePrice)
    ) {
      throw new BadRequestException(MESSAGE.INVALID_DATA);
    }
    const mappedProduct = await this.productMapper.mapAsync(
      data,
      CommissionDto,
      Product,
    );
    const result = await this.productRepository.update(id, {
      ...mappedProduct,
      updatedById: userId,
    });
    return data;
  }

  async getCommission(id: string, companyId: string): Promise<CommissionDto> {
    let filterCondition = getfilterCondition(id);
    if (companyId) {
      filterCondition.companyId = companyId;
    }
    const product = await this.productRepository.findOneOrThrowError({
      where: filterCondition,
      select: {
        basePrice: true,
        minimumPrice: true,
        maximumPrice: true,
        commission: true,
      },
    });
    return this.productMapper.mapAsync(product, Product, CommissionDto);
  }

  async setAutoDraftOnUpdate(
    idOrSlug: string,
    user: AuthPayload,
  ): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: getfilterCondition(idOrSlug),
      select: { id: true, isApproved: true, status: true },
    });

    if (product.isApproved) {
      await this.productRepository.update(product.id, {
        isApproved: false,
        status: ListingStatus.DRAFT,
        updatedById: user.id,
      });
    }
    return product;
  }
}
