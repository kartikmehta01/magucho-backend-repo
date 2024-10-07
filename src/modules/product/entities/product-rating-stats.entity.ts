import { AutoMap } from '@automapper/classes';
import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { Product } from './product.entity';
import { ProductRatingAttribute } from './product-rating-attribute.entity';

@Entity({ name: Tables.ProductRatingStats })
export class ProductRatingStats {
  @DeleteDateColumn({
    type: 'timestamptz',
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  productId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => ProductRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: ProductRatingAttribute;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  ratingAttributeId: string;

  @AutoMap()
  @Column({ type: 'int' })
  sum: number;

  @AutoMap()
  @Column({ type: 'int' })
  count: number;
}
