import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  ObjectLiteral,
  Repository,
  SoftRemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { TrainingReferral } from '../entities/training-referral.entity';
import { ReferralHistory } from '../../../modules/entities';
import { AssetType } from '../../../common/types/asset.type';
import { AssetActionType } from '../../../common/types/asset-action.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';

@EventSubscriber()
export class TrainingReferralSubscriber
  implements EntitySubscriberInterface<TrainingReferral>
{
  listenTo() {
    return TrainingReferral;
  }

  async afterInsert(event: InsertEvent<TrainingReferral>) {
    await this.addReferralHistoryOnCreate(event, event.entity);
  }

  async afterUpdate(event: UpdateEvent<TrainingReferral>) {
    await this.addReferralHistoryOnUpdate(event, event.entity);
  }

  async afterSoftRemove(event: SoftRemoveEvent<TrainingReferral>) {
    await this.addReferralHistoryOnRemove(event, event.entity);
  }

  private async addReferralHistoryOnCreate(
    event: InsertEvent<TrainingReferral>,
    trainingReferral: TrainingReferral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      trainingReferral.id,
      AssetType.TRAINING,
      AssetActionType.CREATE,
      trainingReferral.requestStatus,
      trainingReferral.createdById,
      referralHistoryRepository,
    );
  }

  private async addReferralHistoryOnUpdate(
    event: UpdateEvent<TrainingReferral>,
    trainingReferral: TrainingReferral | ObjectLiteral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      trainingReferral.id,
      AssetType.TRAINING,
      AssetActionType.UPDATE,
      trainingReferral.requestStatus,
      trainingReferral.updatedById,
      referralHistoryRepository,
    );
  }

  private async addReferralHistoryOnRemove(
    event: SoftRemoveEvent<TrainingReferral>,
    trainingReferral: TrainingReferral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      trainingReferral.id,
      AssetType.TRAINING,
      AssetActionType.DELETE,
      trainingReferral.requestStatus,
      trainingReferral.updatedById,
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
