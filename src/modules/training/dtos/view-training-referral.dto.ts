import { AutoMap } from '@automapper/classes';
import { ReferralSourceType } from 'src/common/types/referral-source.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';

export class ViewTrainingReferralDto {
  @AutoMap()
  id: string;

  @AutoMap()
  userId: string;

  @AutoMap()
  trainingId: string;

  @AutoMap()
  message: string;

  @AutoMap()
  source: ReferralSourceType;

  @AutoMap()
  requestStatus: ReferralRequestStatus;
}
