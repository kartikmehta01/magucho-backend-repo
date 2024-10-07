import { Tables } from 'src/database/tables.enum';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Experience } from './experience.entity';
import { PriceOption } from '../../../common/entities/price-option.entity';
import { ExperienceCustomPrice } from './experience-custom-price.entity';

@Entity({ name: Tables.ExperiencePriceOption })
@Unique(['name', 'experienceId'])
export class ExperiencePriceOption extends PriceOption {
  @Index()
  @AutoMap()
  @ManyToOne(() => Experience, (exp) => exp.priceOptions, { nullable: false })
  @JoinColumn({ name: 'experience_id' })
  experience: Experience;

  @AutoMap()
  @Column({ type: 'uuid' })
  experienceId: string;

  @OneToMany(() => ExperienceCustomPrice, (price) => price.priceOption)
  customPrices: ExperienceCustomPrice[];
}
