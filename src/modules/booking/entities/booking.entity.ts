import { AutoMap } from '@automapper/classes';
import {
  ProductBookingSchedule,
  User,
  BookingExperienceSchedule,
  BookingExperienceOption,
  BookingHistory,
  Order,
  Payout,
  Company,
  Invoice,
  Refund,
  RefundRequest,
  SchedularProcess,
} from '../../../modules/entities';
import {
  ManyToOne,
  JoinColumn,
  Column,
  BeforeInsert,
  Entity,
  OneToMany,
  OneToOne,
  VirtualColumn,
  Index,
} from 'typeorm';
import * as crypto from 'crypto';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { Tables } from '../../../database/tables.enum';
import {
  BookingInvoiceStatusType,
  BookingStatusType,
  InvoiceProcessDetails,
} from '../../../common/types/booking-status.type';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { AssetType } from '../../../common/types/asset.type';
import { BookingTrainingSchedule } from './booking-training-schedule.entity';
import { BookingTrainingOption } from './booking-training-option.entity';
import { BookingTotal } from './booking-total.entity';
import { SCHEMA_VALIDATIONS } from '../constants';
import { BookingRefundPolicy } from './booking-refund-policy.entity';
import { getNow } from '../../../common/helpers/date-time.helper';

@Entity({ name: Tables.Booking })
export class Booking extends AbstractAuditableEntity {
  constructor(
    userId: string,
    assetType: AssetType,
    assetName: string,
    total: number = 0,
    status: BookingStatusType = BookingStatusType.PENDING,
  ) {
    super();
    this.userId = userId;
    this.assetType = assetType;
    this.assetName = assetName;
    this.status = status;
    this.total = total;
    this.bookingNumber = `BK-${getNow()
      .valueOf()
      .toString()}-${crypto.randomInt(1000, 9999)}`;
  }

  @Index()
  @AutoMap()
  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @AutoMap()
  @Column({ type: 'uuid' })
  orderId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Payout)
  @JoinColumn({ name: 'payout_id' })
  payout: Payout;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  payoutId: string;

  @Index()
  @AutoMap()
  @OneToOne(() => Invoice, (invoice) => invoice.referenceId, { cascade: true })
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  invoiceId: string;

  @AutoMap()
  @Column({
    length: VALIDATIONS.BOOKING.ENTITY.STATUS.MAX,
    default: BookingInvoiceStatusType.PENDING,
  })
  invoiceStatus: BookingInvoiceStatusType;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  invoiceProcessDetails: InvoiceProcessDetails;

  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @Column({ type: 'uuid' })
  userId: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  companyId: string;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  assetId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.ASSET_TYPE.ENTITY.MAX })
  assetType: AssetType;

  @AutoMap()
  @Column({ type: 'timestamptz' })
  invoiceDate: Date;

  //TODO: create pattern for booking reference
  @Index()
  @AutoMap()
  @Column({ unique: true })
  bookingNumber: string;

  @AutoMap()
  @Column({
    length: VALIDATIONS.BOOKING.ENTITY.STATUS.MAX,
    default: BookingStatusType.PENDING,
  })
  status: BookingStatusType;

  @AutoMap()
  @Column({ length: VALIDATIONS.BOOKING.ENTITY.STATUS.MAX, nullable: true })
  paymentStatus: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.NAME.ENTITY.MAX })
  assetName: string;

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

  @AutoMap()
  @Column({ length: VALIDATIONS.USER.EMAIL.ENTITY.MAX })
  email: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.PHONE.COUNTRY_CODE.MAX })
  countryCode: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.PHONE.NUMBER.MAX })
  contactNumber: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.USER.NAME.ENTITY.MAX })
  billingFirstName: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.USER.NAME.ENTITY.MAX, nullable: true })
  billingLastName: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.LOCATION.ENTITY.ADDRESS.MAX })
  billingAddress1: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.LOCATION.ENTITY.ADDRESS.MAX, nullable: true })
  billingAddress2: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.LOCATION.ENTITY.CITY.MAX })
  billingCity: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.LOCATION.ENTITY.STATE.MAX })
  billingState: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.LOCATION.ENTITY.COUNTRY.MAX })
  billingCountry: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.LOCATION.ENTITY.POSTAL_CODE.MAX })
  billingPostalCode: string;

  @AutoMap()
  @Column({ default: false })
  isGift: boolean;

  @AutoMap()
  @Column({ length: VALIDATIONS.BOOKING.ENTITY.COMMENT.MAX, nullable: true })
  comment: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.BOOKING.ENTITY.SOURCE.MAX, nullable: true })
  source: string;

  // net total = subtotal + tax amount
  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION, // 15
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE, // 2
    default: 0.0,
    transformer: FloatTransformer,
  })
  total: number;

  // net commission =  commission + commission tax
  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.BOOKING_TOTAL.ENTITY.AMOUNT.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.BOOKING_TOTAL.ENTITY.AMOUNT.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  netCommission: number;

  // net pgFee = pgFee + pgFee tax
  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.BOOKING_TOTAL.ENTITY.AMOUNT.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.BOOKING_TOTAL.ENTITY.AMOUNT.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  netPgFee: number;

  @OneToMany(() => ProductBookingSchedule, (schedule) => schedule.booking, {
    cascade: true,
  })
  productBookingSchedule?: ProductBookingSchedule[];

  @OneToOne(() => BookingExperienceSchedule, (schedule) => schedule.booking, {
    cascade: true,
  })
  experienceSchedule: BookingExperienceSchedule;

  @OneToMany(() => BookingExperienceOption, (option) => option.booking, {
    cascade: true,
  })
  experienceOptions: BookingExperienceOption[];

  @OneToOne(() => BookingTrainingSchedule, (schedule) => schedule.booking, {
    cascade: true,
  })
  trainingSchedule: BookingTrainingSchedule;

  @OneToMany(() => BookingTrainingOption, (option) => option.booking, {
    cascade: true,
  })
  trainingOptions: BookingTrainingOption[];

  @OneToMany(() => BookingRefundPolicy, (policy) => policy.booking, {
    cascade: true,
  })
  refundPolicies: BookingRefundPolicy[];

  @OneToMany(() => BookingHistory, (history) => history.booking, {
    cascade: true,
  })
  history: BookingHistory[];

  @OneToMany(() => BookingTotal, (total) => total.booking, {
    cascade: true,
  })
  bookingTotal: BookingTotal[];

  @OneToMany(() => Refund, (refund) => refund.booking, {
    cascade: true,
  })
  refunds: Refund[];

  @OneToOne(() => RefundRequest, (redundRequest) => redundRequest.booking, {
    cascade: true,
  })
  refundRequest: RefundRequest;

  @AutoMap()
  @Column({
    length: VALIDATIONS.ASSET.REFUND_REMARKS.ENTITY.MAX,
    nullable: true,
  })
  refundRemarks: string;

  @AutoMap()
  @Column({
    length: VALIDATIONS.ASSET.SHORT_DESCRIPTION.ENTITY.MAX,
    nullable: true,
  })
  shortDescription: string;

  @VirtualColumn({
    query: (alias: string) =>
      `SELECT "public_url" FROM "training_images"  WHERE "training_id" = ${alias}.asset_id AND "is_primary" = true LIMIT 1`,
  })
  public trgImage: string;

  @VirtualColumn({
    query: (alias: string) =>
      `SELECT "public_url" FROM "experience_images"  WHERE "experience_id" = ${alias}.asset_id AND "is_primary" = true LIMIT 1`,
  })
  public expImage: string;
}
