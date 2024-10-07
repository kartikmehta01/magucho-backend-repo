import { Column, Entity, OneToMany } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { Faq } from './faq.entity';
import { AbstractAuditableEntity } from '../../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS as Validations } from '../../constants';
import { AutoMap } from '@automapper/classes';

@Entity({ name: Tables.FaqCategories })
export class FaqCategory extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: Validations.CATEGORY.ENTITY.NAME.MAX, unique: true })
  name: string;

  @OneToMany(() => Faq, (faq) => faq.category)
  faqs: Faq[];
}
