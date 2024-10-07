import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { SCHEMA_VALIDATIONS } from '../constants';
import { InvoiceItemType } from '../../../common/types/invoice.type';
import { Invoice } from './invoice.entity';
import { BookingTotal } from 'src/modules/entities';
import { RefundTotal } from 'src/modules/refund/entities/refund-total.entity';

@Entity({ name: Tables.InvoiceItem })
export class InvoiceItem extends AbstractAuditableEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => Invoice)
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @AutoMap()
  @Column({ type: 'uuid' })
  invoiceId: string;

  // bookingId or refundId
  @AutoMap()
  @Column({ type: 'uuid' })
  itemId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.INVOICE.ENTITY.INVOICE_TYPE.MAX,
    nullable: true,
  })
  itemType: InvoiceItemType;

  @AutoMap()
  @Column({ type: 'timestamptz' })
  itemDate: Date;

  // booking totals --> each item of array will be booking total
  @AutoMap()
  @Column({ type: 'jsonb', default: [] })
  totals: BookingTotal[] | number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: SCHEMA_VALIDATIONS.INVOICE.ENTITY.AMOUNT.PRECISION, // 15
    scale: SCHEMA_VALIDATIONS.INVOICE.ENTITY.AMOUNT.SCALE, // 4
    default: 0.0,
    transformer: FloatTransformer,
  })
  totalAmount: number;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.INVOICE_ITEM.ENTITY.REMARKS.MAX,
    nullable: true,
  })
  remarks: string;

  // @OneToMany(() => Booking, (booking) => booking.payout, {
  //   cascade: true,
  // })
  // bookings: Booking[];

  refundTotals?: RefundTotal[];
}
