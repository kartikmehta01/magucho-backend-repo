import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { FaqCategory } from './faq-category.entity';
import { AbstractAuditableEntity } from '../../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS as Validations } from '../../constants';
import { AutoMap } from '@automapper/classes';

@Entity({ name: Tables.Faq })
export class Faq extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: Validations.FAQ.DTO.TITLE.MAX })
  title: string;

  @AutoMap()
  @Column({ length: Validations.FAQ.DTO.DESCRIPTION.MAX })
  description: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => FaqCategory)
  @JoinColumn({ name: 'category_id' })
  category: FaqCategory;

  @AutoMap()
  @Column({ type: 'uuid' })
  categoryId: string;
}
