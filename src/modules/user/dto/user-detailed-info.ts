import { AutoMap } from '@automapper/classes';
import { UserInfoDto } from './user-info.dto';
import { UserDetailsDto } from './user-details.dto';

export class UserDetailedInfoDto extends UserInfoDto {
  @AutoMap()
  userDetails: UserDetailsDto;
  @AutoMap()
  isKycVerified: boolean;
  @AutoMap()
  trustCirclesCompleted: number;
  @AutoMap()
  ratingsSum: number;
  @AutoMap()
  ratingsCount: number;
  @AutoMap()
  avgRating: number;
}
