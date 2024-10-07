import { AutoMap } from '@automapper/classes';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { TaxSlabType } from '../../../common/types/tax-slab.type';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { Experience, Product, Training } from '../../../modules/entities';

@Entity({ name: Tables.TaxSlab })
export class TaxSlab {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @AutoMap()
  @Column({ length: 50, unique: true })
  slab: TaxSlabType | string;

  // value in percentage converted to decimal
  @AutoMap()
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 4,
    transformer: FloatTransformer,
  })
  value: number;

  @AutoMap()
  @OneToMany(() => Experience, (experience) => experience.taxSlab, {
    cascade: true,
  })
  experiences: Experience[];

  @AutoMap()
  @OneToMany(() => Product, (product) => product.taxSlab, {
    cascade: true,
  })
  products: Product[];

  @AutoMap()
  @OneToMany(() => Training, (training) => training.taxSlab, {
    cascade: true,
  })
  trainings: Training[];
}
