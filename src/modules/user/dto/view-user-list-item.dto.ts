import { AutoMap } from '@automapper/classes';
import { VerificationStatus } from 'src/common/types/kyc.type';
import { Role } from 'src/common/types/role';

export class ViewUserListItemDto {
  @AutoMap()
  id: string;
  @AutoMap()
  email: string;
  @AutoMap()
  fullName: string;
  @AutoMap()
  phoneNumber: string;
  @AutoMap()
  isEmailVerified: boolean;
  @AutoMap()
  isPhoneVerified: boolean;
  @AutoMap()
  isActive: boolean;
  @AutoMap()
  profilePic: string;
  @AutoMap()
  kycStatus: VerificationStatus;
  @AutoMap()
  joiningDate: Date;
  @AutoMap()
  isVendor: boolean;
}
