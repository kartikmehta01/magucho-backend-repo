import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { TrainingPriceOption } from './training-price-option.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { TrainingCustomSlot } from './training-custom-slot.entity';

@Entity({ name: Tables.TrainingCustomPrice })
@Unique(['slotId', 'priceOptionId'])
export class TrainingCustomPrice extends AbstractAuditableEntity {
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
  @Column({ length: VALIDATIONS.PRICE_OPTION.ENTITY.NAME.MAX, nullable: true })
  name: string;

  @AutoMap()
  @Column({
    length: VALIDATIONS.PRICE_OPTION.ENTITY.DESCRIPTION.MAX,
    nullable: true,
  })
  description: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => TrainingPriceOption, { nullable: false })
  @JoinColumn({ name: 'price_option_id' })
  priceOption: TrainingPriceOption;

  @AutoMap()
  @Column({ type: 'uuid' })
  priceOptionId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => TrainingCustomSlot, (slot) => slot.priceOptions, {
    nullable: false,
  })
  @JoinColumn({ name: 'slot_id' })
  slot: TrainingCustomSlot;

  @AutoMap()
  @Column({ type: 'uuid' })
  slotId: string;

  @AutoMap()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
