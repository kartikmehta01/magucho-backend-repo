import { AutoMap } from '@automapper/classes';
// import { ProductImageDto } from './product-image.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import { ViewImageDto } from 'src/common/dtos/view-image.dto';
import { Location } from 'src/common/dtos/location.dto';
import { AssetInfoSectionDto } from 'src/common/dtos/asset-info-section.dto';
import { AssetDocDto } from 'src/common/dtos/asset-doc.dto';
import { ViewServiceLocationDto } from 'src/modules/admin/dtos/service-location/view-service-location.dto';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { PriceOptionDto } from 'src/common/dtos/price-option.dto';

// Question - In future when Admin needs same entity with additional fields like deleted_at etc.
// how will that be accomodated? New child dto ?
export class ViewProductDetailsDto {
  @AutoMap()
  id: string;
  @AutoMap()
  name: string;

  @AutoMap()
  slug: string;

  @AutoMap()
  description: string;

  @AutoMap()
  shortDescription: string;

  categoryId: string; // shouldn't we use type - UUID?

  categoryName: string;

  categorySlug: string;

  companyId: string; // shouldn't we use type - UUID?

  companyName: string;

  companySlug: string;

  companyLogo: string;

  @AutoMap(() => AssetInfoSectionDto)
  infoSections: AssetInfoSectionDto[];

  @AutoMap(() => ViewImageDto)
  images: ViewImageDto[];

  @AutoMap(() => AssetDocDto)
  documents: AssetDocDto[];

  @AutoMap()
  tags: string[];

  @AutoMap()
  basePrice: number;

  @AutoMap()
  actualPrice: number;

  @AutoMap()
  minDays: number;

  @AutoMap()
  maxDays: number;

  @AutoMap()
  turnAround: number;

  @AutoMap()
  startDate: Date;

  @AutoMap()
  endDate: Date;

  @AutoMap()
  quantity: number;

  @AutoMap()
  primaryLocation: Location;

  @AutoMap()
  locationList: Location[];

  @AutoMap()
  status: ListingStatus;

  @AutoMap()
  totalReviews: number;

  @AutoMap()
  avgRating: number;

  @AutoMap()
  displayPriority: number;

  @AutoMap()
  serviceLocations: ViewServiceLocationDto[];

  @AutoMap()
  isRequestOnly: boolean;

  isWishlisted: boolean;

  @AutoMap()
  requestStatus: ReferralRequestStatus;

  @AutoMap()
  isApproved: boolean;

  @AutoMap()
  priceOptions?: PriceOptionDto;

  @AutoMap()
  taxSlabId: string;
}
