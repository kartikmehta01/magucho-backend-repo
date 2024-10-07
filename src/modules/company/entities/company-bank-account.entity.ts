import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { BankAccount } from '../../../common/entities/bank-account.entity';
import { Company } from './company.entity';
import { AutoMap } from '@automapper/classes';

@Entity({ name: Tables.CompanyBankAccount })
export class CompanyBankAccount extends BankAccount {
  @Index()
  @ManyToOne(() => Company, (company) => company.bankAccounts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;
}
