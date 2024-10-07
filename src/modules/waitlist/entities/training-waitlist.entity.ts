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
import { TrainingCustomSlot, User } from '../../entities';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { MailStatus } from '../../../common/types/mail-status.type';

@Entity({ name: Tables.TrainingWaitlist })
@Unique(['trainingSlotId', 'userId'])
export class TrainingWaitlist {
  @AutoMap()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => TrainingCustomSlot, (trg) => trg.waitlist)
  @JoinColumn({ name: 'training_slot_id' })
  trainingSlot: TrainingCustomSlot;

  @AutoMap()
  @PrimaryColumn({ type: 'uuid' })
  trainingSlotId: string;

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
