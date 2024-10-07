import { AutoMap } from '@automapper/classes';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  VirtualColumn,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { VerificationStatus } from '../../../common/types/kyc.type';
import { Company } from '../../../modules/entities';

@Entity({ name: Tables.BankVerification })
export class BankVerification extends AbstractAuditableEntity {
  constructor(
    companyId: string,
    accountNumber: string,
    ifscCode: string,
    accountHolderName: string,
  ) {
    super();
    this.companyId = companyId;
    this.accountNumber = accountNumber;
    this.ifscCode = ifscCode;
    this.accountHolderName = accountHolderName;
    this.count = 0;
  }
  @Index()
  @AutoMap()
  @ManyToOne(() => Company, (company) => company.verifications)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  @AutoMap()
  @Column({ length: Validations.BANK_ACCOUNT.ACCOUNT_NUMBER.ENTITY.MAX })
  accountNumber: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.NUMBER.MAX })
  ifscCode: string;

  @AutoMap()
  @Column({ length: Validations.BANK_ACCOUNT.ACCOUNT_HOLDER.ENTITY.MAX })
  accountHolderName: string;

  @AutoMap()
  @Column()
  verificationStatus: VerificationStatus;

  @AutoMap()
  @Column({ type: 'int' })
  count: number;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  metaData: any;
}
