import { Check, Column } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS } from '../constants';
import { AbstractAuditableEntity } from './abstract.auditable.entity';

@Check('"order" > 0')
export abstract class DynamicSection extends AbstractAuditableEntity {
  @AutoMap()
  @Column('varchar', {
    length: SCHEMA_VALIDATIONS.DYNAMIC_SECTION.TITLE.ENTITY.MAX,
  })
  title: string;

  @AutoMap()
  @Column('smallint', {
    default: SCHEMA_VALIDATIONS.DYNAMIC_SECTION.ORDER.ENTITY.DEFAULT,
  })
  order: number;

  @AutoMap()
  @Column('varchar', {
    length: SCHEMA_VALIDATIONS.DYNAMIC_SECTION.DESCRIPTION.ENTITY.MAX,
  })
  description: string;
}
