import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Tables } from 'src/database/tables.enum';
import { User } from '../../entities';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import { SCHEMA_VALIDATIONS } from '../constants';
import { ConciergeRequestStatus } from '../../../common/types/concierge-request-status';
import { ConciergeRequestHistory } from './concierge-request-history.entity';

@Entity({ name: Tables.ConciergeRequest })
export class ConciergeRequest extends AbstractEntity {
  @AutoMap()
  @Column({ nullable: true, type: 'uuid' })
  updatedById: string;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by_id' })
  updatedBy: User;

  // TODO: Add the request number
  @AutoMap()
  @Column({ unique: true })
  requestNumber: string;

  @AutoMap()
  @Column({ length: Validations.USER.EMAIL.ENTITY.MAX })
  email: string;

  @AutoMap()
  @Column({ length: Validations.USER.FULL_NAME.ENTITY.MAX })
  name: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.COUNTRY_CODE.MAX })
  countryCode: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.NUMBER.MAX })
  contactNumber: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REQUEST.SUBJECT.ENTITY.MAX })
  subject: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REQUEST.QUERY.ENTITY.MAX })
  query: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.REQUEST.STATUS.ENTITY.MAX,
    default: ConciergeRequestStatus.CREATED,
  })
  status: ConciergeRequestStatus;

  @AutoMap()
  @OneToMany(
    () => ConciergeRequestHistory,
    (history) => history.conciergeRequest,
    { cascade: true },
  )
  history: ConciergeRequestHistory[];
}
