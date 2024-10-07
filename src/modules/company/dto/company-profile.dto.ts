import { AutoMap } from '@automapper/classes';
import { PublicFileDto } from 'src/common/dtos/file.dto';
import { ContactDto } from './contact.dto';
import { AddressDto } from 'src/common/dtos/address.dto';

export class CompanyProfileDto {
  @AutoMap()
  slug: string;

  @AutoMap()
  email: string;

  @AutoMap()
  name: string;

  @AutoMap()
  displayName: string;

  @AutoMap()
  description: string;

  @AutoMap()
  website: string;

  @AutoMap()
  businessIndustry: string;

  @AutoMap()
  @AutoMap(() => PublicFileDto)
  logo: PublicFileDto;

  @AutoMap()
  countryCode: string;

  @AutoMap()
  contactNumber: string;

  @AutoMap()
  isIdentityVerified: boolean;

  @AutoMap()
  isAddressVerified: boolean;

  @AutoMap()
  avgRating: string;

  @AutoMap()
  memberSince: Date;
  @AutoMap()
  companyContacts: ContactDto[];

  @AutoMap()
  companyAddresses: AddressDto[];
}
