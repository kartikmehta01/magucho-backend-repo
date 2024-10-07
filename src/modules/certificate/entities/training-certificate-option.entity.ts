import { Tables } from 'src/database/tables.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Training } from '../../training/entities/training.entity';
import { CertificateOption } from './certificate-option.entity';

@Entity({ name: Tables.TrainingCertificateOption })
@Unique(['name', 'trainingId'])
export class TrainingCertificateOption extends CertificateOption {
  @Index()
  @AutoMap()
  @ManyToOne(() => Training, { nullable: false })
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;
}
