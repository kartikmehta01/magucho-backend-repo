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
import { ExperienceReferral } from '../entities/experience-referral.entity';

@EventSubscriber()
export class ExperienceReferralSubscriber
  implements EntitySubscriberInterface<ExperienceReferral>
{
  listenTo() {
    return ExperienceReferral;
  }

  async afterInsert(event: InsertEvent<ExperienceReferral>) {
    await this.addReferralHistoryOnCreate(event, event.entity);
  }

  async afterUpdate(event: UpdateEvent<ExperienceReferral>) {
    await this.addReferralHistoryOnUpdate(event, event.entity);
  }

  async afterSoftRemove(event: SoftRemoveEvent<ExperienceReferral>) {
    await this.addReferralHistoryOnRemove(event, event.entity);
  }

  private async addReferralHistoryOnCreate(
    event: InsertEvent<ExperienceReferral>,
    experienceReferral: ExperienceReferral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      experienceReferral.id,
      AssetType.EXPERIENCE,
      AssetActionType.CREATE,
      experienceReferral.requestStatus,
      experienceReferral.createdById,
      referralHistoryRepository,
    );
  }

  private async addReferralHistoryOnUpdate(
    event: UpdateEvent<ExperienceReferral>,
    experienceReferral: ExperienceReferral | ObjectLiteral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      experienceReferral.id,
      AssetType.EXPERIENCE,
      AssetActionType.UPDATE,
      experienceReferral.requestStatus,
      experienceReferral.updatedById,
      referralHistoryRepository,
    );
  }

  private async addReferralHistoryOnRemove(
    event: SoftRemoveEvent<ExperienceReferral>,
    experienceReferral: ExperienceReferral,
  ) {
    const referralHistoryRepository =
      event.manager.getRepository(ReferralHistory);

    await this.createNewReferralHistory(
      experienceReferral.id,
      AssetType.EXPERIENCE,
      AssetActionType.DELETE,
      experienceReferral.requestStatus,
      experienceReferral.updatedById,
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
