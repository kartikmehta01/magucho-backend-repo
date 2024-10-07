import { AutoMap } from '@automapper/classes';
import { AuthType } from 'src/authentication/dto/auth-data';
import { PublicFileDto } from 'src/common/dtos/file.dto';

export class UserInfoDto {
  @AutoMap()
  id: string;
  @AutoMap()
  email: string;
  @AutoMap()
  userName: string;
  @AutoMap()
  firstName: string;
  @AutoMap()
  lastName: string;
  @AutoMap()
  countryCode: string;
  @AutoMap()
  contactNumber: string;
  @AutoMap()
  isEmailVerified: boolean;
  @AutoMap()
  isPhoneVerified: boolean;
  @AutoMap()
  authType: AuthType;
  @AutoMap()
  profilePic: PublicFileDto;
  @AutoMap()
  dateOfBirth: Date;
  @AutoMap()
  fullname?: string;
  @AutoMap()
  isActive: boolean;
}
