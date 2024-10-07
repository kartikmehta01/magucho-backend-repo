import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { MaritalStatus } from '../../../common/types/marital-status.type';
import { Tables } from '../../../database/tables.enum';
import { Entity, Column, JoinColumn, OneToOne, Index } from 'typeorm';
import { User } from './user.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.UserDetails })
export class UserDetails extends AbstractAuditableEntity {
  @AutoMap()
  @Column({
    nullable: true,
    length: VALIDATIONS.USER.MARITAL_STATUS.ENTITY.MAX,
  })
  maritalStatus: MaritalStatus | null;

  @AutoMap()
  @Column({ type: 'smallint', nullable: true })
  children: number;

  @AutoMap()
  @Column('text', { array: true, default: [] })
  interests: string[];

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  user_id: string;

  @Index()
  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
