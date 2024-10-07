import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { SCHEMA_VALIDATIONS } from '../constants';
import { AbstractAuditableEntity } from './abstract.auditable.entity';

export abstract class AssetImage extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ASSET_IMAGE.BASE_PATH.ENTITY.MAX })
  basePath: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ASSET_IMAGE.FILE_NAME.ENTITY.MAX })
  fileName: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ASSET_IMAGE.ALT.ENTITY.MAX,
    nullable: true,
  })
  alt: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ASSET_IMAGE.PUBLIC_URL.ENTITY.MAX })
  publicUrl: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isPrimary: boolean;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ASSET_IMAGE.GROUP_TAG.ENTITY.MAX,
    nullable: true,
  })
  groupTag: string;
}
