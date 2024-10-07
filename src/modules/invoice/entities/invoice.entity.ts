import { AutoMap } from '@automapper/classes';
import { Company, Payout } from '../../entities';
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
import { InvoiceMailStatus, SCHEMA_VALIDATIONS } from '../constants';
import { InvoiceType } from '../../../common/types/invoice.type';
import { SCHEMA_VALIDATIONS as CompanyValidations } from '../../../modules/company/constants';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { InvoiceItem } from './invoice-item.entity';
import { InvoiceTotal } from './invoice-total.entity';

@Entity({ name: Tables.Invoice })
export class Invoice extends AbstractAuditableEntity {
  @Index()
  @AutoMap()
  @Column({ unique: true })
  invoiceNumber: string;

  // payoutId --> vendor invoice
  // bookingId --> customer invoice
  @AutoMap()
  @Column({ type: 'uuid' })
  referenceId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.INVOICE.ENTITY.INVOICE_TYPE.MAX,
    nullable: true,
  })
  invoiceType: InvoiceType;

  @AutoMap()
  @Column({ type: 'timestamptz' })
  invoiceDate: Date;

  @AutoMap()
  @Column({
    length: VALIDATIONS.UPLOAD_FILE.BASE_PATH.ENTITY.MAX,
    nullable: true,
  })
  basePath: string;

  @AutoMap()
  @Column({
    length: VALIDATIONS.UPLOAD_FILE.FILE_NAME.ENTITY.MAX,
    nullable: true,
  })
  fileName: string;

  // **************** Issuer Details ****************

  @Index()
  @AutoMap()
  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  // company display name
  @AutoMap()
  @Column({ length: CompanyValidations.COMPANY.ENTITY.DISPLAY_NAME.MAX })
  companyName: string;

  @AutoMap()
  @Column({ length: CompanyValidations.COMPANY.ENTITY.GST_NUMBER.MAX })
  companyGstNumber: string;

  @AutoMap()
  @Column({ length: CompanyValidations.COMPANY.ENTITY.PAN_NUMBER.MAX })
  companyPanNumber: string;

  // complete company address
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.INVOICE.ENTITY.ADDRESS.MAX })
  companyAddress: string;

  // ****************** Billing Details ****************

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.INVOICE.ENTITY.NAME.MAX })
  billingFullName: string;

  // complete billing address
  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.INVOICE.ENTITY.ADDRESS.MAX })
  billingAddress: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.GST_NUMBER.MAX,
    nullable: true,
  })
  billingGstNumber: string;

  // ****************** Shipping Details ****************

  @AutoMap()
  @Column({ length: VALIDATIONS.LOCATION.ENTITY.STATE.MAX, nullable: true })
  deliveryState: string;

  // ****************** Payment Details ****************

  // total amount
  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.INVOICE.ENTITY.AMOUNT.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.INVOICE.ENTITY.AMOUNT.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  totalAmount: number;

  // ****************** Mail Details ****************

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.INVOICE.ENTITY.MAIL_STATUS.MAX,
    default: InvoiceMailStatus.PENDING,
  })
  mailStatus: InvoiceMailStatus;

  @AutoMap()
  @Column({ nullable: true })
  mailError: string;

  // ****************** Relations ****************

  @OneToMany(() => InvoiceItem, (invoiceItem) => invoiceItem.invoice, {
    cascade: true,
  })
  invoiceItems: InvoiceItem[];

  @OneToOne(() => Payout, (payout) => payout.invoice)
  payout: Payout;

  @OneToMany(() => InvoiceTotal, (total) => total.invoice, {
    cascade: true,
  })
  invoiceTotals: InvoiceTotal[];
}
