import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Training } from './training.entity';
import { SlotOption } from '../../../common/entities/slot-option.entity';

@Entity({ name: Tables.TrainingSlotOption })
@Unique(['name', 'trainingId'])
@Index(['startTime', 'endTime', 'trainingId'], {
  unique: true,
  where: `"deleted_at" IS NULL`,
})
@Index(['trainingId', 'startTime'], {
  unique: true,
  where: `"end_time" IS NULL AND "deleted_at" IS NULL`,
})
export class TrainingSlotOption extends SlotOption {
  @Index()
  @AutoMap()
  @ManyToOne(() => Training, (trg) => trg.slotOptions, { nullable: false })
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;
}
