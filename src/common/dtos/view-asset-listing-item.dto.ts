import { AutoMap } from '@automapper/classes';
import { Location } from 'src/common/dtos/location.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import { AssetStatusHistoryDto } from './asset-status-history.dto';

export class ViewAssetListingDto {
  @AutoMap()
  id: string;
  @AutoMap()
  name: string;

  @AutoMap()
  slug: string;

  @AutoMap()
  shortDescription: string;

  @AutoMap()
  displayPriority: number;

  @AutoMap()
  categoryId: string;

  categoryName: string;

  categorySlug: string;

  primaryImagePublicUrl: string;

  @AutoMap()
  companyId: string;

  companyName: string;

  companyLogo: string;

  companySlug: string;

  @AutoMap()
  tags: string[];

  @AutoMap()
  bookingPrice: number;

  @AutoMap()
  startDate: Date;

  @AutoMap()
  endDate: Date;

  @AutoMap()
  quantity: number;

  @AutoMap()
  primaryLocation?: Location;

  @AutoMap()
  status?: ListingStatus;

  @AutoMap()
  ratingsCount: number;

  @AutoMap()
  ratingsSum: number;

  @AutoMap()
  avgRating: number;

  isWishlisted: boolean;

  @AutoMap()
  statusHistory: AssetStatusHistoryDto;
}
