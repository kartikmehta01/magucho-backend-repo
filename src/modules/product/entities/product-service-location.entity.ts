import { Entity, ManyToOne, JoinColumn, Column, Unique, Index } from 'typeorm';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Tables } from '../../../database/tables.enum';
import { Product } from './product.entity';
import { ServiceLocation } from '../../admin/entities/service-location/service-location.entity';

@Entity({ name: Tables.ProductServiceLocation })
@Unique(['productId', 'serviceLocationId'])
export class ProductServiceLocation extends AbstractEntity {
  @Index()
  @ManyToOne(() => Product, { nullable: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ nullable: true, type: 'uuid' })
  productId: string;

  @Index()
  @ManyToOne(() => ServiceLocation, { nullable: true })
  @JoinColumn({ name: 'service_location_id' })
  serviceLocation: ServiceLocation;

  @Column({ nullable: true, type: 'uuid' })
  serviceLocationId: string;
}
