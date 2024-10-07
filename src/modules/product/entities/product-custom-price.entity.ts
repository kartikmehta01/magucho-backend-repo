import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { ProductSchedule } from './product-schedule.entity';
import { ProductPriceOption } from './product-price-option.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';

@Entity({ name: Tables.ProductCustomPrice })
export class ProductCustomPrice extends AbstractAuditableEntity {
  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  price: number;

  @Index()
  @AutoMap()
  @ManyToOne(() => ProductPriceOption, { nullable: false })
  @JoinColumn({ name: 'price_option_id' })
  priceOption: ProductPriceOption;

  @AutoMap()
  @Column({ type: 'uuid' })
  priceOptionId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => ProductSchedule, { nullable: false })
  @JoinColumn({ name: 'schedule_id' })
  schedule: ProductSchedule;

  @AutoMap()
  @Column({ type: 'uuid' })
  scheduleId: string;
}
