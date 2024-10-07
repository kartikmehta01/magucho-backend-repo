import { Entity, ManyToOne, JoinColumn, PrimaryColumn, Index } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Tables } from 'src/database/tables.enum';
import { Product, User } from '../../../modules/entities';

@Entity({ name: Tables.ProductWishlist })
export class ProductWishlist {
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
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  userId: string;
}
