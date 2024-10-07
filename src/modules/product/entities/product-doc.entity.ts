import { Entity, ManyToOne, JoinColumn, Column, Index } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { UploadFile } from '../../../common/entities/upload-file.entity';
import { Product } from './product.entity';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';

@Entity({ name: Tables.ProductDoc })
export class ProductDoc extends UploadFile {
  @Index()
  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.ASSET_DOC.DOC_TITLE.ENTITY.MAX })
  docTitle: string;

  @AutoMap()
  @Column('smallint', {
    default: SCHEMA_VALIDATIONS.ASSET_DOC.ORDER.DEFAULT,
  })
  order: number;
}
