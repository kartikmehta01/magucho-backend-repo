import { AutoMap } from '@automapper/classes';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { ReferralRequestStatus } from '../../../common/types/referral-request-status';
import { AssetType } from '../../../common/types/asset.type';
import { AssetActionType } from '../../../common/types/asset-action.type';
import { User } from '../../../modules/entities';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { SCHEMA_VALIDATIONS } from '../constants';

@Entity({ name: Tables.ReferralHistory })
export class ReferralHistory {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @AutoMap()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @AutoMap()
  @Column({ type: 'uuid' })
  createdById: string;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @AutoMap()
  @Column({ type: 'uuid' })
  referralId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.ASSET_TYPE.ENTITY.MAX })
  assetType: AssetType;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REFERRAL.HISTORY.ACTION.MAX })
  action: AssetActionType;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REFERRAL.STATUS.MAX })
  requestStatus: ReferralRequestStatus;
}
