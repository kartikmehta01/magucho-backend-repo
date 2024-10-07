import { AutoMap } from '@automapper/classes';
import { AssetRefundPolicyDto } from './asset-refund-policy.dto';

export class AssetRefundDto {
  @AutoMap()
  id: string;
  nonRefundable: boolean;

  @AutoMap()
  refundRemarks: string;

  @AutoMap()
  refundPolicies: AssetRefundPolicyDto[];
}
