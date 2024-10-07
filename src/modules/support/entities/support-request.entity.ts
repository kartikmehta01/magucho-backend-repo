import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Tables } from 'src/database/tables.enum';
import { ISupportRequest } from '../interfaces/support-request.interface';
import { User } from '../../../modules/entities';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { SCHEMA_VALIDATIONS } from '../constants';

@Entity({ name: Tables.SupportRequests })
export class SupportRequest extends AbstractEntity implements ISupportRequest {
  @AutoMap()
  @Column({ length: VALIDATIONS.USER.EMAIL.ENTITY.MAX })
  email: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REQUEST.SUBJECT.ENTITY.MAX })
  subject: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REQUEST.QUERY.ENTITY.MAX })
  query: string;

  @AutoMap()
  @Column({ nullable: true, type: 'uuid' })
  userId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
