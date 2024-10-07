import { Tables } from '../../../database/tables.enum';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { AutoMap } from '@automapper/classes';
@Entity({ name: Tables.BusinessIndustry })
export class BusinessIndustry {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    length: SCHEMA_VALIDATIONS.BUSINESS_INDUSTRY.NAME.ENTITY.MAX,
    unique: true,
  })
  name: string;

  @Column({
    length: SCHEMA_VALIDATIONS.BUSINESS_INDUSTRY.VALUE.ENTITY.MAX,
    unique: true,
  })
  value: string;
}
