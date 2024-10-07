import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { ExperiencePriceOption } from './experience-price-option.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { ExperienceCustomSlot } from './experience-custom-slot.entity';

@Entity({ name: Tables.ExperienceCustomPrice })
@Unique(['slotId', 'priceOptionId'])
export class ExperienceCustomPrice extends AbstractAuditableEntity {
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
  @ManyToOne(() => ExperiencePriceOption, { nullable: false })
  @JoinColumn({ name: 'price_option_id' })
  priceOption: ExperiencePriceOption;

  @AutoMap()
  @Column({ type: 'uuid' })
  priceOptionId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => ExperienceCustomSlot, (slot) => slot.priceOptions, {
    nullable: false,
  })
  @JoinColumn({ name: 'slot_id' })
  slot: ExperienceCustomSlot;

  @AutoMap()
  @Column({ type: 'uuid' })
  slotId: string;

  @AutoMap()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
