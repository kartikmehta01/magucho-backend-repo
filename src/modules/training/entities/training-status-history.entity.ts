import { AutoMap } from '@automapper/classes';
import { AbstractHistoryEntity } from '../../../common/entities/abstract.history.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { ListingStatus } from '../../../common/types/listing-status';
import { Training } from './training.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { Tables } from '../../../database/tables.enum';

@Entity(Tables.TrainingStatusHistory)
export class TrainingStatusHistory extends AbstractHistoryEntity {
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.HISTORY.STATUS.MAX })
  status: ListingStatus;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.HISTORY.REMARKS.ENTITY.MAX,
    nullable: true,
  })
  remarks: string;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Training)
  @JoinColumn({ name: 'training_id' })
  training: Training;
}
