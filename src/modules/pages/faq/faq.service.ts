import { BadRequestException, Inject, Injectable } from '@nestjs/common';

import { CreateFaqDto } from './dto/create-faq.dto';
import { FaqServiceInterface } from './interfaces/faq.service.interface';
import { Faq } from './entities/faq.entity';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { PAGINATION } from 'src/common/constants';
import { CreateFaqCategoryDto } from './dto/create-faq-category.dto';
import { FaqCategoryRepositoryInterface } from './interfaces/faq-category.repository.interface';
import { FaqRepositoryInterface } from './interfaces/faq.repository.interface';
import { FaqCategory } from './entities/faq-category.entity';
import { ClassProperty } from 'src/common/types/common.type';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { View } from 'typeorm/schema-builder/view/View';
import { ViewFaqDto } from './dto/view-faq.dto';
import { ViewFaqCategoryDto } from './dto/view-faq-category.dto';
import { DeepPartial } from 'typeorm';
import { orderBy } from 'lodash';

@Injectable()
export class FaqService implements FaqServiceInterface {
  constructor(
    @Inject('FaqRepositoryInterface')
    public readonly faqRepository: FaqRepositoryInterface,
    @Inject('FaqCategoryRepositoryInterface')
    public readonly faqCategoryRepository: FaqCategoryRepositoryInterface,
    @InjectMapper() private readonly faqMapper: Mapper,
  ) {}

  async create(data: CreateFaqDto, createdByUserId: string) {
    return this.faqRepository.saveWithAudit(data, createdByUserId);
  }

  async createCategory(data: CreateFaqCategoryDto, createdByUserId: string) {
    return this.faqCategoryRepository.saveWithAudit(data, createdByUserId);
  }

  async findAll(
    filter: BaseFilterDto<Faq>,
  ): Promise<PaginatedResponse<ViewFaqDto>> {
    if (filter.where?.category) {
      filter.where['category.name'] = filter.where.category;
      delete filter.where.category;
    }

    filter.relations = {
      category: ['name'] as ClassProperty<FaqCategory>,
    };
    filter.sort = [{ updatedAt: 'DESC' }];

    const builder = this.faqRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const faqs = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.faqMapper.mapArrayAsync(faqs, Faq, ViewFaqDto),
    };
  }

  async getAllCategories(
    filter: BaseFilterDto<FaqCategory>,
  ): Promise<PaginatedResponse<ViewFaqCategoryDto>> {
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];

    const builder = this.faqCategoryRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const categories = await builder.getMany();
    return {
      totalCount,
      page: filter.page,
      limit: filter.limit,
      rows: await this.faqMapper.mapArrayAsync(
        categories,
        FaqCategory,
        ViewFaqCategoryDto,
      ),
    };
  }

  async updateCategory(
    categoryId: string,
    updatedCategoryDto: CreateFaqCategoryDto,
    updatedByUserId: string,
  ): Promise<ViewFaqCategoryDto> {
    const updates: DeepPartial<FaqCategory> = {
      ...updatedCategoryDto,
      updatedById: updatedByUserId,
    };
    await this.faqCategoryRepository.update(categoryId, updates);
    return this.faqMapper.mapAsync(updates, FaqCategory, ViewFaqCategoryDto);
  }

  async update(
    faqId: string,
    updatedDto: CreateFaqDto,
    updatedByUserId: string,
  ): Promise<ViewFaqDto> {
    const updates: DeepPartial<Faq> = {
      ...updatedDto,
      updatedById: updatedByUserId,
    };
    await this.faqRepository.update(faqId, updates);
    return this.faqMapper.mapAsync(updates, Faq, ViewFaqDto);
  }

  async remove(id: string, removedByUserId: string): Promise<DeleteResponse> {
    const faq = await this.faqRepository.findOneOrThrowError({
      where: {
        id,
      },
    });

    if (!faq) {
      throw new BadRequestException('Faq not found');
    }

    const deletedFaq = await this.faqRepository.softRemoveWithAudit(
      faq,
      removedByUserId,
    );

    return { deletedId: deletedFaq.id };
  }

  async removeCategory(
    id: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const category = await this.faqCategoryRepository.findOneOrThrowError({
      where: {
        id,
      },
      relations: { faqs: true },
    });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    // Check if any of the related children are active
    const hasAtleastOneChildActive = category.faqs.length > 0;

    if (hasAtleastOneChildActive) {
      throw new BadRequestException(
        'There are active FAQs under this category. Please delete them first.',
      );
    }

    // None of the children are Active, so we can deactivate category
    const deletedCategory =
      await this.faqCategoryRepository.softRemoveWithAudit(
        category,
        removedByUserId,
      );

    // return deletedCategory.id;
    return { deletedId: deletedCategory.id };
  }
}
