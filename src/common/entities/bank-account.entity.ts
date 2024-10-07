import { AutoMap } from '@automapper/classes';
import { Column } from 'typeorm';
import { SCHEMA_VALIDATIONS } from '../constants';
import { AbstractAuditableEntity } from './abstract.auditable.entity';
import { BankAccountType } from '../types/bank-account-type';

export abstract class BankAccount extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.BANK_ACCOUNT.BANK_NAME.ENTITY.MAX })
  bankName: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.BANK_ACCOUNT.ACCOUNT_NUMBER.ENTITY.MAX,
  })
  accountNumber: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.BANK_ACCOUNT.IFSC_CODE.ENTITY.MAX })
  ifscCode: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.BANK_ACCOUNT.ACCOUNT_HOLDER.ENTITY.MAX })
  accountHolder: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.BANK_ACCOUNT.ACCOUNT_TYPE.ENTITY.MAX })
  accountType: BankAccountType;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isPrimary: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isVerified: boolean;
}
