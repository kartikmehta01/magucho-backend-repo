import { AutoMap } from '@automapper/classes';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { ConciergeRequest } from './concierge-request.entity';
import { ConciergeRequestStatus } from '../../../common/types/concierge-request-status';
import { User } from '../../../modules/entities';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';

@Entity({ name: Tables.ConciergeRequestHistory })
export class ConciergeRequestHistory {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @AutoMap()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => ConciergeRequest)
  @JoinColumn({ name: 'concierge_request_id' })
  conciergeRequest: ConciergeRequest;

  @AutoMap()
  @Column({ type: 'uuid' })
  conciergeRequestId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.REQUEST.STATUS.ENTITY.MAX })
  status: ConciergeRequestStatus;

  @AutoMap()
  @Column({
    length: VALIDATIONS.REQUEST.REMARKS.ENTITY.MAX,
    nullable: true,
  })
  remarks: string;
}
