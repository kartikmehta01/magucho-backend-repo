import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { AssetType } from 'src/common/types/asset.type';
import { ViewWaitlistDto } from '../dtos/view-waitlist.dto';

export interface WaitlistServiceInterface {
  getWaitlist(
    slotId: string,
    type: AssetType,
    filter: PaginationFilterDto,
  ): Promise<PaginatedResponse<ViewWaitlistDto>>;

  addUserToWaitlist(slotId: string, userId: string, type: AssetType);

  removeUserFromWaitlist(slotId: string, userId: string, type: AssetType);

  sendEmailToAllWaitlistedSlots(slotIds: string[], assetType: AssetType);
}
