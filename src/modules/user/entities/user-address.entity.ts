import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Address } from '../../../common/entities/address.entity';
import { AutoMap } from '@automapper/classes';
import { User } from './user.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.UserAddress })
export class UserAddress extends Address {
  @Index()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @Column({ type: 'uuid' })
  userId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.ADDRESS.MAX,
    nullable: true,
  })
  locality: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.LOCATION.ENTITY.LANDMARK.MAX,
    nullable: true,
  })
  landmark: string;
}
