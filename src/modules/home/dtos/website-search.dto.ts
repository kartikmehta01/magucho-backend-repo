import { AutoMap } from '@automapper/classes';

export class WebsiteSearchDto {
  @AutoMap()
  assetType: string;

  @AutoMap()
  name: string;

  @AutoMap()
  slug: string;

  @AutoMap()
  tags: string[];

  @AutoMap()
  categoryName: string;

  @AutoMap()
  companyName: string;
}
