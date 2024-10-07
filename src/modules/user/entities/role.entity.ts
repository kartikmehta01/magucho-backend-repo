import { Tables } from '../../../database/tables.enum';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Entity, Column } from 'typeorm';
import { Role as AvailableRoles } from '../../../common/types/role';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.Roles })
export class Role extends AbstractEntity {
  @Column({ length: SCHEMA_VALIDATIONS.USER.ROLE.ENTITY.MAX, unique: true })
  name: AvailableRoles;
}
