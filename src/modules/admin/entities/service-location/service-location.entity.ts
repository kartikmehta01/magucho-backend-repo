import { Column, Entity, OneToMany } from 'typeorm';
import { Location } from '../../../../common/entities/location.entity';
import { AutoMap } from '@automapper/classes';
import { Tables } from 'src/database/tables.enum';
import { ProductServiceLocation } from '../../../product/entities/product-service-location.entity';

@Entity({ name: Tables.ServiceLocation })
export class ServiceLocation extends Location {
  @AutoMap()
  @Column({ unique: true })
  slug: string;

  @AutoMap()
  @Column({ type: 'bool', default: true })
  isEnabled: boolean;

  @OneToMany(() => ProductServiceLocation, (psl) => psl.product, {
    cascade: true,
  })
  productServiceLocation: ProductServiceLocation[];
}
