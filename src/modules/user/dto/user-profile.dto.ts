import { AutoMap } from '@automapper/classes';
import { ViewUserCompletedTrainingDto } from 'src/modules/training/dtos/view-user-completed-training.dto';

export class UserProfileDto {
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
  fullName: string;
  @AutoMap()
  countryCode: string;
  @AutoMap()
  contactNumber: string;
  @AutoMap()
  phoneNumber: string;
  @AutoMap()
  isEmailVerified: boolean;
  @AutoMap()
  isPhoneVerified: boolean;
  @AutoMap()
  profilePic: string;
  @AutoMap()
  trainingsCompleted: number;
  @AutoMap()
  isProductVendor: boolean;
  @AutoMap()
  isTrainer: boolean;
  @AutoMap()
  isExperienceVendor: boolean;
  @AutoMap()
  companyId?: string;
  @AutoMap()
  avgRating: number;
  @AutoMap()
  endorsementCount: number;
  @AutoMap()
  trustCirclesCompleted: number;
}
