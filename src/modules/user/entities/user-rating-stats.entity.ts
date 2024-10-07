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
import { User } from './user.entity';
import { UserRatingAttribute } from './user-rating-attribute.entity';

@Entity({ name: Tables.UserRatingStats })
export class UserRatingStats {
  @DeleteDateColumn({
    type: 'timestamptz',
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  userId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => UserRatingAttribute)
  @JoinColumn({ name: 'rating_attribute_id' })
  ratingAttribute: UserRatingAttribute;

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
