import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { Product } from './product.entity';
import { ProductCustomPrice } from './product-custom-price.entity';

@Entity({ name: Tables.ProductSchedule })
@Unique(['date', 'productId'])
export class ProductSchedule extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ type: 'date' })
  date: Date;

  @AutoMap()
  @Column({ type: 'smallint', default: 0 })
  bookedQuantity: number;

  @Index()
  @AutoMap()
  @ManyToOne(() => Product, { nullable: false })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET_SCHEDULE.STATUS.ENTITY.MAX })
  status: string;

  @AutoMap()
  @OneToMany(() => ProductCustomPrice, (option) => option.schedule, {
    cascade: true,
  })
  priceOptions?: ProductCustomPrice[];
}
