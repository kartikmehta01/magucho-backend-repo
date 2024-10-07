import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Tables } from '../../../../database/tables.enum';
import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../../common/entities/abstract.auditable.entity';
import { Category } from './category.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../../common/constants';

@Entity({ name: Tables.CategoryImages })
export class CategoryImage extends AbstractAuditableEntity {
  @Index()
  @ManyToOne(() => Category, (category) => category.categoryImages, {
    nullable: false,
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @AutoMap()
  @Column({ type: 'uuid' })
  categoryId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET_IMAGE.BASE_PATH.ENTITY.MAX })
  basePath: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET_IMAGE.FILE_NAME.ENTITY.MAX })
  fileName: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET_IMAGE.PUBLIC_URL.ENTITY.MAX })
  publicUrl: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isPrimary: boolean;

  @AutoMap()
  @Column({
    length: VALIDATIONS.ASSET_IMAGE.GROUP_TAG.ENTITY.MAX,
    nullable: true,
  })
  groupTag: string;
}
