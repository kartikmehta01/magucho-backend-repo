import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Product } from './product.entity';
import { PriceOption } from '../../../common/entities/price-option.entity';

@Entity({ name: Tables.ProductPriceOption })
@Unique(['name', 'productId'])
export class ProductPriceOption extends PriceOption {
  @Index()
  @AutoMap()
  @ManyToOne(() => Product, { nullable: false })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;
}
