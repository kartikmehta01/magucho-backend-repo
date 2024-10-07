import { AutoMap } from '@automapper/classes';
import { ListItem } from 'src/common/types/common.type';
import { KycType, KycTypeInterface } from 'src/common/types/kyc.type';
import { VerificationItemDto } from './verification.dto';

export class CompanyValidationListDto {
  @AutoMap()
  isIdentityVerified: boolean;

  @AutoMap()
  isAddressVerified: boolean;

  @AutoMap()
  itemsToVerifyAddress: readonly KycTypeInterface[];

  @AutoMap()
  itemsToVerifyIdentity: readonly KycTypeInterface[];

  @AutoMap()
  approvedVerificationList: VerificationItemDto[];
}

export class UserValidationListDto {
  @AutoMap()
  isKycVerified: boolean;

  @AutoMap()
  itemsToVerifyUser: ListItem<KycType>[];

  @AutoMap()
  approvedVerificationList: VerificationItemDto[];
}
