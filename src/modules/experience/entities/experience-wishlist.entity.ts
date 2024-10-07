import { Entity, ManyToOne, JoinColumn, PrimaryColumn, Index } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Tables } from 'src/database/tables.enum';
import { Experience, User } from '../../../modules/entities';

@Entity({ name: Tables.ExperienceWishlist })
export class ExperienceWishlist {
  @Index()
  @AutoMap()
  @ManyToOne(() => Experience, (exp) => exp.wishlist)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  experienceId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  userId: string;
}
