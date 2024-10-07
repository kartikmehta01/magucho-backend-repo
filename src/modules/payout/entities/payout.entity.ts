import { AutoMap } from '@automapper/classes';
import { Booking, Company, CompanyBankAccount, Refund } from '../../entities';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { PaymentType } from '../../../common/types/payment.type';
import { PayoutStatusType } from '../../../common/types/payout-status.type';
import { SCHEMA_VALIDATIONS } from '../constants';
import { Invoice } from '../../../modules/invoice/entities/invoice.entity';

@Entity({ name: Tables.Payout })
export class Payout extends AbstractAuditableEntity {
  @Index()
  @AutoMap()
  @Column({ unique: true })
  payoutNumber: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  @Index()
  @AutoMap()
  @OneToOne(() => Invoice, (invoice) => invoice.payout, { cascade: true })
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @AutoMap()
  @Column({ type: 'uuid' })
  invoiceId: string;

  @AutoMap()
  @ManyToOne(() => CompanyBankAccount)
  @JoinColumn({ name: 'company_bank_account_id' })
  companyBankAccount: CompanyBankAccount;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyBankAccountId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.BANK_ACCOUNT.ACCOUNT_NUMBER.ENTITY.MAX })
  accountNumber: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.BANK_ACCOUNT.IFSC_CODE.ENTITY.MAX })
  ifscCode: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.PAYOUT.PAYMENT_REMARKS.ENTITY.MAX,
    nullable: true,
  })
  paymentRemarks: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.PAYOUT.PAYMENT_MODE.ENTITY.MAX,
    nullable: true,
  })
  paymentMode: PaymentType;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  totalAmount: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  tds: number; // 1% of total amount

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.PAYOUT.STATUS.ENTITY.MAX,
    default: PayoutStatusType.DRAFT,
  })
  status: PayoutStatusType;

  @OneToMany(() => Booking, (booking) => booking.payout, {
    cascade: true,
  })
  bookings: Booking[];

  @OneToMany(() => Refund, (refund) => refund.payout, {
    cascade: true,
  })
  refunds: Refund[];
}
