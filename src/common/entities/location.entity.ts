import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { SCHEMA_VALIDATIONS } from '../constants';
import { AbstractAuditableEntity } from './abstract.auditable.entity';

export abstract class Location extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.ADDRESS.MAX })
  address: string;

  @AutoMap()
  @Column({ type: 'double precision', nullable: true })
  lat: number;

  @AutoMap()
  @Column({ type: 'double precision', nullable: true })
  long: number;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.CITY.MAX })
  city: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.STATE.MAX })
  state: string;
}
