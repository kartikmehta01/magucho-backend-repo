import { Entity, ManyToOne, JoinColumn, Column, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Product } from './product.entity';
import { DynamicSection } from '../../../common/entities/dynamic-section.entity';
import { AutoMap } from '@automapper/classes';

@Entity({ name: Tables.ProductInfoSections })
export class ProductInfoSection extends DynamicSection {
  @Index()
  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;
}
