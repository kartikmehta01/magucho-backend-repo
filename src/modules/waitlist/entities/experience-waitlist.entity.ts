import {
  Entity,
  ManyToOne,
  JoinColumn,
  PrimaryColumn,
  Index,
  Unique,
  CreateDateColumn,
  Column,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Tables } from 'src/database/tables.enum';
import { ExperienceCustomSlot, User } from '../../entities';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { MailStatus } from '../../../common/types/mail-status.type';

@Entity({ name: Tables.ExperienceWaitlist })
@Unique(['experienceSlotId', 'userId'])
export class ExperienceWaitlist {
  @AutoMap()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => ExperienceCustomSlot, (exp) => exp.waitlist)
  @JoinColumn({ name: 'experience_slot_id' })
  experienceSlot: ExperienceCustomSlot;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  experienceSlotId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  userId: string;

  @AutoMap()
  @Column({
    length: VALIDATIONS.ASSET_WAITLIST.MAIL_STATUS.ENTITY.MAX,
    default: MailStatus.PENDING,
  })
  mailStatus: MailStatus;

  @AutoMap()
  @Column({ nullable: true })
  mailError: string;

  @AutoMap()
  @Column({ type: 'timestamptz', nullable: true })
  lastWaitlistMailSent: Date;
}
