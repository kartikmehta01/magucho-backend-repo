import { Entity, ManyToOne, JoinColumn, Column, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Training } from './training.entity';
import { DynamicSection } from '../../../common/entities/dynamic-section.entity';
import { AutoMap } from '@automapper/classes';

@Entity({ name: Tables.TrainingInfoSections })
export class TrainingInfoSection extends DynamicSection {
  @Index()
  @ManyToOne(() => Training, (trg) => trg.infoSections)
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;
}
