import { Injectable } from '@nestjs/common';
import { HomeServiceInterface } from './interfaces/home.service.interface';
import { WebsiteSearchViewRepository } from 'src/repositories/website-search-view.repository';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { WebsiteSearchView } from './entities/website-search-view.entity';
import { PAGINATION } from 'src/common/constants';
import { WebsiteSearchDto } from './dtos/website-search.dto';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { TaxSlabRepository } from 'src/repositories/tax-slab.repository';
import { TaxSlabType } from 'src/common/types/tax-slab.type';
import { ExperienceRepository, TrainingRepository } from 'src/repositories';
import { createLabelsFromValues } from 'src/common/helpers/string.helper';
import { TagSearch } from './dtos/tagSearch.dto';
import { AssetType } from 'src/common/types/asset.type';
import { SelectionFilterDto } from 'src/common/dtos/selection-filter.dto';
import { BusinessIndustryRepository } from 'src/repositories/business-industry.repository';

@Injectable()
export class HomeService implements HomeServiceInterface {
  constructor(
    private readonly websiteSearchViewRepository: WebsiteSearchViewRepository,
    private readonly taxSlabRepository: TaxSlabRepository,
    private readonly experienceRepository: ExperienceRepository,
    private readonly trainingRepository: TrainingRepository,
    private readonly businessIndustryRepository: BusinessIndustryRepository,
    @InjectMapper() private readonly homeMapper: Mapper,
  ) {}

  async findAssets(
    filter: BaseFilterDto<WebsiteSearchView>,
  ): Promise<PaginatedResponse<WebsiteSearchDto>> {
    filter.searchColumns = ['name', 'categoryName', 'companyName'];

    const builder =
      this.websiteSearchViewRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const results = await builder.getMany();

    const mappedResults = await this.homeMapper.mapArrayAsync(
      results,
      WebsiteSearchView,
      WebsiteSearchDto,
    );

    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: mappedResults,
    };
  }

  async getTaxSlabs() {
    const taxSlabs = await this.taxSlabRepository.findAll({
      order: { value: 'ASC' },
    });
    const taxSlabList = taxSlabs
      .sort((a, b) => a.value - b.value)
      .map((item) => {
        return {
          value: item.id,
          label: `${TaxSlabType[item.slab]} - ${(item.value * 100).toFixed(
            2,
          )} %`,
        };
      });
    return taxSlabList;
  }

  async getBusinessIndustries() {
    const businessIndustries = await this.businessIndustryRepository.findAll({
      order: { value: 'ASC' },
    });
    const businessIndustriesList = businessIndustries
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((item) => {
        return {
          value: item.value,
          label: item.name,
        };
      });
    return businessIndustriesList;
  }

  async searchTags(filter: TagSearch) {
    let data;
    if (!filter.search) {
      if (filter.assetType === AssetType.EXPERIENCE) {
        data = await this.experienceRepository.repo
          .createQueryBuilder()
          .select('tags')
          .limit(PAGINATION.LIMIT_TEN)
          .getRawMany();
      } else {
        data = await this.trainingRepository.repo
          .createQueryBuilder()
          .select('tags')
          .limit(PAGINATION.LIMIT_TEN)
          .getRawMany();
      }
    } else {
      if (filter.assetType === AssetType.EXPERIENCE) {
        data = await this.experienceRepository.repo
          .createQueryBuilder()
          .where(`ARRAY_TO_STRING(tags, '||') ILIKE :search`, {
            search: `%${filter.search}%`,
          })
          // .where('tags ILIKE :search', { search: `%${filter.search}%` })
          .select('tags')
          .getRawMany();
      } else {
        data = await this.trainingRepository.repo
          .createQueryBuilder()
          .where(`ARRAY_TO_STRING(tags, '||') ILIKE :search`, {
            search: `%${filter.search}%`,
          })
          .select('tags')
          .getRawMany();
      }
    }
    let uniqueTags = [];
    if (!filter.search) {
      uniqueTags = [...new Set(data.flatMap((obj) => obj.tags))].slice(0, 10);
    } else {
      uniqueTags = [...new Set(data.flatMap((obj) => obj.tags))].filter(
        (tag) =>
          tag &&
          filter.search &&
          String(tag).toLowerCase().includes(filter.search.toLowerCase()),
      );
    }
    return createLabelsFromValues(
      uniqueTags.sort((a, b) => a.localeCompare(b)),
    );
  }

  selectTags(filter: SelectionFilterDto) {
    return createLabelsFromValues(filter.select);
  }
}
