import { Entity, ManyToOne, JoinColumn, Column, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { UploadFile } from '../../../common/entities/upload-file.entity';
import { Experience } from './experience.entity';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.ExperienceDocs })
export class ExperienceDoc extends UploadFile {
  @Index()
  @ManyToOne(() => Experience, (exp) => exp.documents)
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ASSET_DOC.DOC_TITLE.ENTITY.MAX })
  docTitle: string;

  @AutoMap()
  @Column('smallint', {
    default: SCHEMA_VALIDATIONS.ASSET_DOC.ORDER.DEFAULT,
  })
  order: number;
}
