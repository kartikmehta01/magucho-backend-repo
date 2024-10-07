import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Training } from './training.entity';
import { ScheduleStatus } from '../../../common/types/schedule-status';
import { TrainingCustomSlot } from './training-custom-slot.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.TrainingSchedule })
@Unique(['startDate', 'endDate', 'trainingId'])
export class TrainingSchedule extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ type: 'date' })
  startDate: Date;

  @AutoMap()
  @Column({ type: 'date' })
  endDate: Date;

  @Index()
  @AutoMap()
  @ManyToOne(() => Training, (training) => training.schedule, {
    nullable: false,
  })
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET_SCHEDULE.STATUS.ENTITY.MAX })
  status: ScheduleStatus;

  @AutoMap()
  @OneToMany(() => TrainingCustomSlot, (option) => option.schedule, {
    cascade: true,
  })
  // TODO: Change name to customSlots
  slotOptions?: TrainingCustomSlot[];
}
