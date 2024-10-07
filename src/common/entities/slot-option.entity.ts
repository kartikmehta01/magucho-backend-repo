import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { AbstractAuditableEntity } from './abstract.auditable.entity';

export abstract class SlotOption extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: VALIDATIONS.SLOT_OPTION.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({ type: 'timetz' })
  startTime: string;

  @AutoMap()
  @Column({ type: 'timetz', nullable: true })
  endTime: string;

  @AutoMap()
  @Column({ type: 'smallint' })
  quantity: number;

  @AutoMap()
  @Column({ default: false })
  isAllDay: boolean;

  @AutoMap()
  @Column({ default: false })
  isDefault: boolean;
}
