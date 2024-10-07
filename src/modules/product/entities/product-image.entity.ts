import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Product } from './product.entity';
import { AutoMap } from '@automapper/classes';
import { AssetImage } from '../../../common/entities/asset-image.entity';

@Entity({ name: Tables.ProductImages })
export class ProductImage extends AssetImage {
  @Index()
  @ManyToOne(() => Product, (product) => product.images) //{ nullable: false }??
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;
}
