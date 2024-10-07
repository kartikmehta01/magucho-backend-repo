import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { Training } from './training.entity';
import { AutoMap } from '@automapper/classes';
import { Location } from '../../../common/entities/location.entity';

@Entity({ name: Tables.TrainingLocation })
export class TrainingLocation extends Location {
  @Index()
  @OneToOne(() => Training, (training) => training.primaryLocation)
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;
}
