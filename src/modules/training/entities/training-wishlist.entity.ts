import { Entity, ManyToOne, JoinColumn, PrimaryColumn, Index } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Tables } from 'src/database/tables.enum';
import { Training, User } from '../../../modules/entities';

@Entity({ name: Tables.TrainingWishlist })
export class TrainingWishlist {
  @Index()
  @AutoMap()
  @ManyToOne(() => Training, (trg) => trg.wishlist)
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  trainingId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  userId: string;
}
