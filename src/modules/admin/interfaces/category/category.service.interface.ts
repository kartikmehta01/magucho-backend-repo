import { Role } from 'src/common/types/role';
import { CategoryFilterDto } from '../../dtos/category/category-filter.dto';
import { CreateUpdateCategoryDto } from '../../dtos/category/create-update-category.dto';
import { ViewCategoryDto } from '../../dtos/category/view-category.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Category } from '../../entities/category/category.entity';

export interface CategoryServiceInterface {
  findCategoryBySlug(slug: string, role: Role): Promise<ViewCategoryDto>;

  findCategories(
    filter: BaseFilterDto<Category>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewCategoryDto>>;

  getCategoriesList(user?: AuthPayload): Promise<any>;

  addCategory(
    data: CreateUpdateCategoryDto,
    createdByUserId: string,
  ): Promise<ViewCategoryDto>;

  removeCategory(
    categoryId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  updateCategory(
    categoryId: string,
    updatedCategory: CreateUpdateCategoryDto,
    updateByUserId: string,
  ): Promise<ViewCategoryDto>;
}
