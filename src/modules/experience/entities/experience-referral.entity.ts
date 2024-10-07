import { AutoMap } from '@automapper/classes';
import { Experience, User } from '../../entities';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReferralSourceType } from '../../../common/types/referral-source.type';
import { ReferralRequestStatus } from '../../../common/types/referral-request-status';

@Entity({ name: Tables.ExperienceReferral })
@Unique(['email', 'experienceId'])
export class ExperienceReferral extends AbstractAuditableEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  userId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.USER.EMAIL.ENTITY.MAX })
  email: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Experience, (exp) => exp.experienceReferrals)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ASSET_REFERRAL.MESSAGE.ENTITY.MAX,
    nullable: true,
  })
  message: string;

  @AutoMap()
  @Column()
  source: ReferralSourceType;

  @AutoMap()
  @Column()
  requestStatus: ReferralRequestStatus;
}
