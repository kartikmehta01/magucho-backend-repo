import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { SCHEMA_VALIDATIONS } from '../constants';
import { AbstractAuditableEntity } from './abstract.auditable.entity';

export abstract class Address extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.ADDRESS.MAX })
  streetAddress: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.CITY.MAX })
  city: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.STATE.MAX })
  state: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.COUNTRY.MAX })
  country: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.POSTAL_CODE.MAX })
  postalCode: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isVerified: boolean;
}
