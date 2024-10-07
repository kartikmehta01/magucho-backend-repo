import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { AbstractAuditableEntity } from './abstract.auditable.entity';

export class AssetRefundPolicy extends AbstractAuditableEntity {
  // value in percentage
  @AutoMap()
  @Column({ type: 'smallint' })
  value: number;

  @AutoMap()
  @Column({ type: 'smallint' })
  days: number;

  @AutoMap()
  @Column({ type: 'smallint' })
  hours: number;

  @AutoMap()
  @Column({ type: 'smallint' })
  order: number;
}
