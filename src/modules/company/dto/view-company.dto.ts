import { AutoMap } from '@automapper/classes';
import { Expose } from 'class-transformer';
import { AddressDto } from 'src/common/dtos/address.dto';
import { PublicFileDto } from 'src/common/dtos/file.dto';
import { VerificationStatus } from 'src/common/types/kyc.type';
import { OrganizationType } from 'src/common/types/organization.type';
import { Role } from 'src/common/types/role';

export class ViewCompanyDto {
  // Conditionally exposed
  @AutoMap()
  @Expose({ groups: [Role.ADMIN, Role.VENDOR] })
  id?: string;

  @AutoMap()
  slug: string;

  @AutoMap()
  name: string;

  @AutoMap()
  email: string;

  @AutoMap()
  displayName: string;

  @AutoMap()
  website: string;

  @AutoMap()
  businessIndustry: string;

  @AutoMap()
  @AutoMap(() => AddressDto)
  address: AddressDto;

  @AutoMap()
  @AutoMap(() => PublicFileDto)
  logo: PublicFileDto;

  @AutoMap()
  signatureBasePath: string;

  @AutoMap()
  signatureFileName: string;

  @AutoMap()
  avgRating: number;

  @AutoMap()
  requestId: string;

  @AutoMap()
  gstNumber: string;

  @AutoMap()
  countryCode: string;

  @AutoMap()
  contactNumber: string;

  @AutoMap()
  isActive: boolean;

  @AutoMap()
  organizationType: OrganizationType;

  @AutoMap()
  description: string;

  @AutoMap()
  isIdentityVerified: boolean;

  @AutoMap()
  isAddressVerified: boolean;

  @AutoMap()
  isPhoneVerified: boolean;

  @AutoMap()
  memberSince: Date;

  @AutoMap()
  kycStatus: VerificationStatus;

  vendorName: string;
  vendorId: string;

  profilePic: string;

  vendorEmail: string;
}
