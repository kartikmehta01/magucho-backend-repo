import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Faq, FaqCategory } from '../../../entities';
import { CreateFaqCategoryDto } from '../dto/create-faq-category.dto';
import { CreateFaqDto } from '../dto/create-faq.dto';
import { ViewFaqDto } from '../dto/view-faq.dto';
import { ViewFaqCategoryDto } from '../dto/view-faq-category.dto';

export interface FaqServiceInterface {
  create(data: CreateFaqDto, createdByUserId: string): Promise<Faq>;
  update(
    faqId: string,
    updatedFaq: CreateFaqDto,
    updateByUserId: string,
  ): Promise<ViewFaqDto>;
  findAll(options?: BaseFilterDto<Faq>): Promise<PaginatedResponse<ViewFaqDto>>;
  remove(id: string, removedByUserId: string): Promise<DeleteResponse>;

  createCategory(
    data: CreateFaqCategoryDto,
    createdByUserId: string,
  ): Promise<FaqCategory>;
  updateCategory(
    categoryId: string,
    updatedCategory: CreateFaqCategoryDto,
    updateByUserId: string,
  ): Promise<ViewFaqCategoryDto>;
  getAllCategories(
    filter: BaseFilterDto<FaqCategory>,
  ): Promise<PaginatedResponse<ViewFaqCategoryDto>>;
  removeCategory(
    categoryId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;
}
