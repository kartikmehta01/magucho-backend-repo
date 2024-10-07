import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Training } from 'src/modules/entities';
import { WebsiteSearchDto } from '../dtos/website-search.dto';
import { TagSearch } from '../dtos/tagSearch.dto';
import { SelectionFilterDto } from 'src/common/dtos/selection-filter.dto';

export interface HomeServiceInterface {
  findAssets(
    filter: BaseFilterDto<Training>,
  ): Promise<PaginatedResponse<WebsiteSearchDto>>;

  getTaxSlabs();
  getBusinessIndustries();
  searchTags(filter: TagSearch);
  selectTags(filter: SelectionFilterDto);
}
