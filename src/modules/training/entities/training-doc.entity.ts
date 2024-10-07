import { Entity, ManyToOne, JoinColumn, Column, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { UploadFile } from '../../../common/entities/upload-file.entity';
import { Training } from './training.entity';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.TrainingDocs })
export class TrainingDoc extends UploadFile {
  @Index()
  @ManyToOne(() => Training, (trg) => trg.documents)
  @JoinColumn({ name: 'training_id' })
  training: Training;

  @AutoMap()
  @Column({ type: 'uuid' })
  trainingId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ASSET_DOC.DOC_TITLE.ENTITY.MAX })
  docTitle: string;

  @AutoMap()
  @Column('smallint', {
    default: SCHEMA_VALIDATIONS.ASSET_DOC.ORDER.DEFAULT,
  })
  order: number;
}
