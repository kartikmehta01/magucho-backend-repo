import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import {
  KycStep,
  KycType,
  VerificationStatus,
} from '../../../common/types/kyc.type';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { User } from './user.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.UserVerification })
@Unique(['userId', 'verificationType'])
export class UserVerification extends AbstractEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @Column({ type: 'uuid' })
  userId: string;

  @AutoMap()
  @Column()
  verificationType: KycType;

  @AutoMap()
  @Column()
  verificationStep: KycStep;

  @AutoMap()
  @Column()
  verificationStatus: VerificationStatus;

  // Encrypted
  @AutoMap()
  @Column({ length: VALIDATIONS.USER.VERIFICATION_ID.ENTITY.MAX })
  idNumber: string;

  @AutoMap()
  @Column({ type: 'int' })
  count: number;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  metaData: any;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isAdminOverride: boolean;
}
