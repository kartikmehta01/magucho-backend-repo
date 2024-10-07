import { AutoMap } from '@automapper/classes';
import { AssetActionType } from 'src/common/types/asset-action.type';
import { AssetType } from 'src/common/types/asset.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';

export class ReferralHistoryDto {
  @AutoMap()
  id: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  createdById: string;

  @AutoMap()
  referralId: string;

  @AutoMap()
  assetType: AssetType;

  @AutoMap()
  action: AssetActionType;

  @AutoMap()
  requestStatus: ReferralRequestStatus;

  @AutoMap()
  fullName: string;

  @AutoMap()
  email: string;
}
