import { Tables } from '../../../../database/tables.enum';
import { Entity, Column, OneToMany } from 'typeorm';
import { Experience, Product, Training } from '../../../entities';
import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../constants';
import { CategoryImage } from './category-image.entity';

@Entity({ name: Tables.Categories })
export class Category extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.CATEGORY.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.CATEGORY.ENTITY.DESCRIPTION.MAX })
  description: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.CATEGORY.ENTITY.SHORT_DESCRIPTION.MAX })
  shortDescription: string;

  @AutoMap()
  @OneToMany(() => CategoryImage, (categoryImages) => categoryImages.category, {
    cascade: true,
  })
  categoryImages: CategoryImage[];

  @AutoMap()
  @Column({ unique: true })
  slug: string;

  @AutoMap()
  @Column({ type: 'smallint' })
  displayPriority: number;

  @AutoMap()
  @Column({
    default: SCHEMA_VALIDATIONS.CATEGORY.ENTITY.POPULARITY_INDEX.DEFAULT,
  })
  popularityIndex: number;

  @AutoMap()
  @OneToMany(() => Product, (product) => product.category, {
    cascade: true,
  })
  products: Product[];

  @AutoMap()
  @OneToMany(() => Experience, (experience) => experience.category, {
    cascade: true,
  })
  experiences: Experience[];

  @AutoMap()
  @OneToMany(() => Training, (training) => training.category, {
    cascade: true,
  })
  trainings: Training[];
}
