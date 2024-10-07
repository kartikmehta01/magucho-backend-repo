import { AutoMap } from '@automapper/classes';
import { Location } from 'src/common/dtos/location.dto';

export class UserWishlistDto {
  @AutoMap()
  userId: string;

  @AutoMap()
  assetId: string;

  @AutoMap()
  assetType: string;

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

  @AutoMap()
  categoryName: string;

  @AutoMap()
  categorySlug: string;

  @AutoMap()
  primaryImagePublicUrl: string;

  @AutoMap()
  companyId: string;

  @AutoMap()
  companyName: string;

  @AutoMap()
  companyLogo: string;

  @AutoMap()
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
  totalReviews: number;

  @AutoMap()
  avgRating: number;
}
