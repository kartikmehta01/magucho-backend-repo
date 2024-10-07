import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Address } from '../../../common/entities/address.entity';
import { Company } from './company.entity';
import { AutoMap } from '@automapper/classes';

@Entity({ name: Tables.CompanyAddress })
export class CompanyAddress extends Address {
  @Index()
  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;
}
