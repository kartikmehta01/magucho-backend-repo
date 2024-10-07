import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Training } from './training.entity';
import { PriceOption } from '../../../common/entities/price-option.entity';

@Entity({ name: Tables.TrainingPriceOption })
@Unique(['name', 'trainingId'])
export class TrainingPriceOption extends PriceOption {
  @Index()
  @AutoMap()
  @ManyToOne(() => Training, (trg) => trg.priceOptions, { nullable: false })
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;
}
