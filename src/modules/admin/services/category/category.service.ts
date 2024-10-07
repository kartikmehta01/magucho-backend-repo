import { BadRequestException, Injectable } from '@nestjs/common';
import { CategoryServiceInterface } from '../../interfaces/category/category.service.interface';
import { InjectMapper } from '@automapper/nestjs';
import {
  CategoryFilterDto,
  CategorySortType,
} from '../../dtos/category/category-filter.dto';
import { CategoryRepository } from '../../../../repositories/category.repository';
import { Mapper } from '@automapper/core';
import { Category } from '../../../entities';
import { isEntityActive } from '../../../../common/utility';
import { BaseFilterDto } from '../../../../common/dtos/base-filter.dto';
import { PAGINATION } from '../../../../common/constants';
import { CategoryImagesRepository } from '../../../../repositories/category-images.repository';
import { CreateUpdateCategoryDto } from '../../dtos/category/create-update-category.dto';
import { CreateImageDto } from '../../../../common/dtos/create-image.dto';
import { ViewCategoryDto } from '../../dtos/category/view-category.dto';
import { CategoryImage } from '../../entities/category/category-image.entity';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { classToPlain, instanceToPlain, plainToClass } from 'class-transformer';
import { Role } from 'src/common/types/role';
import { AuthHelper } from 'src/common/helpers/auth.helper';
import { DTOSanitizerHelper } from 'src/common/helpers/dto.sanitizer.helper';
import { ViewImageDto } from 'src/common/dtos/view-image.dto';
import { AssetActionType } from 'src/common/types/asset-action.type';
import { DeepPartial } from 'typeorm';
import { ClassProperty } from 'src/common/types/common.type';

@Injectable()
export class CategoryService implements CategoryServiceInterface {
  constructor(
    //FIXME: Inject a base CategoryRepository @Inject('CategoryRepository')
    // @Inject('currentUser') private readonly currentUser: AuthPayload,
    private readonly categoryRepository: CategoryRepository,
    private readonly categoryImagesRepository: CategoryImagesRepository,
    @InjectMapper() private readonly categoryMapper: Mapper,
  ) {}

  async findCategoryBySlug(
    slug: string,
    userRole: Role,
  ): Promise<ViewCategoryDto> {
    const category = await this.categoryRepository
      .advanceFilterBuilder({
        where: {
          slug,
        },
        relations: {
          categoryImages: true,
        },
      })
      .getOne();

    const mappedCategory = await this.categoryMapper.mapAsync(
      category,
      Category,
      ViewCategoryDto,
    );

    if (!category) {
      throw new BadRequestException('Category Not Found');
    }

    const transformedCategory = this._sanitizeSingleCategoryForUserRole(
      mappedCategory,
      userRole,
    );
    return transformedCategory;
  }

  async findCategories(
    filter: BaseFilterDto<Category>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewCategoryDto>> {
    // const filter = this._getUpdatedBaseFilter(categoryFilter);
    filter.searchColumns = ['name', 'description', 'shortDescription'];
    filter.relations = {
      categoryImages: true,
    };
    filter.sort = filter.sort ?? [{ displayPriority: 'ASC' }];

    const builder = this.categoryRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const categories = await builder.getMany();

    // this mapping gets all fields in dto mapped. Sanitization to be done next
    const mappedCategories = await this.categoryMapper.mapArrayAsync(
      categories,
      Category,
      ViewCategoryDto,
    );
    const userRole = AuthHelper.GetUserRoleInCurrentContext(user);

    const transformedCategories = this._sanitizeMultipleCategoriesForUserRole(
      mappedCategories,
      userRole,
    );

    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: transformedCategories,
    };
  }

  async getCategoriesList(user: AuthPayload): Promise<any> {
    const categories = await this.categoryRepository.findAll({
      select: { id: true, name: true, slug: true },
    });

    return categories.map((category) => ({
      value:
        user?.active_role === Role.ADMIN || user?.active_role === Role.VENDOR
          ? category.id
          : category.slug,
      label: category.name,
    }));
  }

  private _sanitizeSingleCategoryForUserRole(
    category: ViewCategoryDto,
    userRole: Role,
  ): ViewCategoryDto {
    const sanitizedCategory = DTOSanitizerHelper.SanitizeDTO(
      category,
      ViewCategoryDto,
      userRole,
    );

    if (category.images) {
      const sanitizedImages = category.images.map((img) =>
        DTOSanitizerHelper.SanitizeDTO(img, ViewImageDto, userRole),
      );
      sanitizedCategory.images = sanitizedImages;
    }

    return sanitizedCategory;
  }

  private _sanitizeMultipleCategoriesForUserRole(
    mappedCategories: ViewCategoryDto[],
    userRole: Role,
  ): ViewCategoryDto[] {
    const transformedCategories: ViewCategoryDto[] = [];
    // User is not an admin, omit admin-only fields
    mappedCategories.forEach((category) => {
      transformedCategories.push(
        this._sanitizeSingleCategoryForUserRole(category, userRole),
      );
    });

    return transformedCategories;
  }

  private _getUpdatedBaseFilter(categoryFilter: CategoryFilterDto) {
    const filter = new BaseFilterDto<Category>();

    filter.search = categoryFilter.search;
    filter.limit = categoryFilter.pageSize;
    filter.page = categoryFilter.page;

    filter.searchColumns = ['name', 'description', 'shortDescription'];
    filter.relations = {
      categoryImages: true,
    };

    switch (categoryFilter.sort) {
      case CategorySortType.NAME_ASCENDING:
        filter.sort = [{ name: 'ASC' }];
        break;
      case CategorySortType.NAME_DESCENDING:
        filter.sort = [{ name: 'DESC' }];
        break;
      case CategorySortType.POPULARITY:
        filter.sort = [{ popularityIndex: 'DESC' }];
        break;
      default:
        filter.sort = [{ displayPriority: 'DESC' }];
    }
    return filter;
  }

  async addCategory(
    data: CreateUpdateCategoryDto,
    createdByUserId: string,
  ): Promise<ViewCategoryDto> {
    const category = this.categoryMapper.map(
      data,
      CreateUpdateCategoryDto,
      Category,
    );

    // Check if category with same name already exists
    const existingCategory = await this.categoryRepository.findOne({
      where: { name: category.name },
    });

    if (existingCategory) {
      throw new BadRequestException('Category with same name already exists');
    }

    if (data.categoryImages && data.categoryImages.length > 0) {
      const categoryImages = data.categoryImages.map((img) => {
        const categoryImg = this.categoryMapper.map(
          img,
          CreateImageDto,
          CategoryImage,
        );
        return categoryImg;
      });

      category.categoryImages =
        await this.categoryImagesRepository.createMultipleWithAudit(
          categoryImages,
          createdByUserId,
        );
    } else {
      throw new BadRequestException('Category Images not found');
    }

    const createdCategory = await this.categoryRepository.saveWithAudit(
      category,
      createdByUserId,
    );

    return this.categoryMapper.mapAsync(
      createdCategory,
      Category,
      ViewCategoryDto,
    );
  }

  async removeCategory(
    id: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const category = await this.categoryRepository.findOneOrThrowError({
      where: {
        id,
      },
      select: { id: true },
      relationLoadStrategy: 'query',
      relations: ['products', 'experiences', 'trainings', 'categoryImages'],
    });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    //TODO: The following should be done in a Transaction as an atomic operation
    //otherwise due to cascading all active products/experiences/trainings will be marked as
    // removed (to check if this propogates further to all grand children too)

    // Check if any of the related children are active
    const hasAtleastOneChildActive =
      category.products.length > 0 ||
      category.experiences.length > 0 ||
      category.trainings.length > 0;

    if (hasAtleastOneChildActive) {
      throw new BadRequestException(
        'There are active experiences/trainings under this category. Please delete them first.',
      );
    }

    // None of the children are Active, so we can deactivate category
    category.slug = `${category.slug}-${Date.now()}`;
    category.updatedById = removedByUserId;

    // Do in parallel Promise.all
    const [updatedCategory, deletedCategory] = await Promise.all([
      this.categoryRepository.save(category),
      this.categoryRepository.softRemoveWithAudit(category, removedByUserId),
    ]);

    // return deletedCategory.id;

    return { deletedId: deletedCategory.id };
  }

  async updateCategory(
    categoryId: string,
    updatedCategoryDto: CreateUpdateCategoryDto,
    updatedByUserId: string,
  ): Promise<ViewCategoryDto> {
    let updatedImages: CategoryImage[];
    if (updatedCategoryDto.categoryImages) {
      const categoryImages = await this.categoryImagesRepository.findAll({
        where: {
          categoryId: categoryId,
        },
        select: {
          id: true,
        },
      });
      const imageIds = categoryImages.map((image) => image.id);

      updatedCategoryDto.categoryImages.forEach((image) => {
        if (image.id && !imageIds.includes(image.id))
          throw new BadRequestException('Invalid Image Id');
      });

      const upsertList = updatedCategoryDto.categoryImages.filter(
        (item) =>
          item.actionType === AssetActionType.CREATE ||
          item.actionType === AssetActionType.UPDATE,
      );

      const deleteList = updatedCategoryDto.categoryImages.filter(
        (item) => item.actionType === AssetActionType.DELETE,
      );

      let trainingImagesToUpsert = await this.categoryMapper.mapArrayAsync(
        upsertList,
        CreateImageDto,
        CategoryImage,
      );
      trainingImagesToUpsert = trainingImagesToUpsert.map((image) => ({
        ...image,
        categoryId: categoryId,
      }));

      let trainingImagesToDelete = await this.categoryMapper.mapArrayAsync(
        deleteList,
        CreateImageDto,
        CategoryImage,
      );
      //FIXME: to be done atomically

      await this.categoryImagesRepository.softRemoveList(
        trainingImagesToDelete,
      );

      updatedImages = await this.categoryImagesRepository.saveMultipleWithAudit(
        trainingImagesToUpsert,
        updatedByUserId,
      );
    }

    const category = this.categoryMapper.map(
      updatedCategoryDto,
      CreateUpdateCategoryDto,
      Category,
    );

    let { categoryImages, ...updates }: DeepPartial<Category> = Object.keys(
      category,
    ).reduce((result, key) => {
      if (category[key] || updatedCategoryDto[key]) {
        result[key] = category[key];
      }
      return result;
    }, {});

    await this.categoryRepository.update(categoryId, {
      ...updates,
      updatedById: updatedByUserId,
    });
    let updateCategory: DeepPartial<Category> = { ...updates };
    if (updatedImages) {
      updateCategory = { ...updates, categoryImages: updatedImages };
    }

    return this.categoryMapper.mapAsync(
      updateCategory,
      Category,
      ViewCategoryDto,
    );
  }
}
