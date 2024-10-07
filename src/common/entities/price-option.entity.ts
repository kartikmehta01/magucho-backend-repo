import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { AbstractAuditableEntity } from './abstract.auditable.entity';
import { FloatTransformer } from '../types/float.transformer';

export abstract class PriceOption extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: VALIDATIONS.PRICE_OPTION.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.PRICE_OPTION.ENTITY.DESCRIPTION.MAX })
  description: string;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  price: number;

  @AutoMap()
  @Column({ default: false })
  isDefault: boolean;
}
