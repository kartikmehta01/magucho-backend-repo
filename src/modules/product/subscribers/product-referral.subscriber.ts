import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  ObjectLiteral,
  Repository,
  SoftRemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { ReferralHistory } from '../../entities';
import { AssetType } from '../../../common/types/asset.type';
import { AssetActionType } from '../../../common/types/asset-action.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { ProductReferral } from '../entities/product-referral.entity';

@EventSubscriber()
export class ProductReferralSubscriber
  implements EntitySubscriberInterface<ProductReferral>
{
  listenTo() {
    return ProductReferral;
  }

  async afterInsert(event: InsertEvent<ProductReferral>) {
    await this.addReferralHistoryOnCreate(event, event.entity);
  }

  async afterUpdate(event: UpdateEvent<ProductReferral>) {
    await this.addReferralHistoryOnUpdate(event, event.entity);
  }

  async afterSoftRemove(event: SoftRemoveEvent<ProductReferral>) {
    await this.addReferralHistoryOnRemove(event, event.entity);
  }

  private async addReferralHistoryOnCreate(
    event: InsertEvent<ProductReferral>,
    productReferral: ProductReferral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      productReferral.id,
      AssetType.PRODUCT,
      AssetActionType.CREATE,
      productReferral.requestStatus,
      productReferral.createdById,
      referralHistoryRepository,
    );
  }

  private async addReferralHistoryOnUpdate(
    event: UpdateEvent<ProductReferral>,
    productReferral: ProductReferral | ObjectLiteral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      productReferral.id,
      AssetType.PRODUCT,
      AssetActionType.UPDATE,
      productReferral.requestStatus,
      productReferral.updatedById,
      referralHistoryRepository,
    );
  }

  private async addReferralHistoryOnRemove(
    event: SoftRemoveEvent<ProductReferral>,
    productReferral: ProductReferral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      productReferral.id,
      AssetType.PRODUCT,
      AssetActionType.DELETE,
      productReferral.requestStatus,
      productReferral.updatedById,
      referralHistoryRepository,
    );
  }

  private async createNewReferralHistory(
    referralId: string,
    assetType: AssetType,
    action: AssetActionType,
    requestStatus: ReferralRequestStatus,
    createdById: string,
    referralHistoryRepository: Repository<ReferralHistory>,
  ) {
    const newReferralHistory = new ReferralHistory();

    newReferralHistory.referralId = referralId;
    newReferralHistory.assetType = assetType;
    newReferralHistory.action = action;
    newReferralHistory.requestStatus = requestStatus;
    newReferralHistory.createdById = createdById;

    await referralHistoryRepository.insert(newReferralHistory);
  }
}
