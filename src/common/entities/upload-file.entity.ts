import { Column } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS } from '../constants';
import { UploadType } from '../types/upload.type';
import { AbstractEntity } from './abstract.entity';
import { AbstractAuditableEntity } from './abstract.auditable.entity';

export abstract class UploadFile extends AbstractAuditableEntity {
  @AutoMap()
  @Column()
  uploadType: UploadType;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.UPLOAD_FILE.BASE_PATH.ENTITY.MAX })
  basePath: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.UPLOAD_FILE.FILE_NAME.ENTITY.MAX })
  fileName: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.UPLOAD_FILE.PUBLIC_URL.ENTITY.MAX })
  publicUrl: string;
}
