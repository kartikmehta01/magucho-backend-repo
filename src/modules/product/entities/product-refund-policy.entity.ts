import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { AutoMap } from '@automapper/classes';
import { AssetRefundPolicy } from '../../../common/entities/asset-refund-policy.entity';
import { Product } from './product.entity';

@Entity({ name: Tables.ProductRefundPolicy })
export class ProductRefundPolicy extends AssetRefundPolicy {
  @Index()
  @ManyToOne(() => Product, (product) => product.refundPolicies)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;
}
