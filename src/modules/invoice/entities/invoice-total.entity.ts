import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { Invoice } from '../../entities';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { InvoiceTotalType } from '../../../common/types/invoice.type';

@Entity({ name: Tables.InvoiceTotal })
export class InvoiceTotal extends AbstractEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => Invoice)
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @AutoMap()
  @Column({ type: 'uuid' })
  invoiceId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.INVOICE_TOTAL.ENTITY.TYPE.MAX })
  type: InvoiceTotalType;

  @AutoMap()
  @Column({ length: VALIDATIONS.INVOICE_TOTAL.ENTITY.DESCRIPTION.MAX })
  description: string;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 4,
    transformer: FloatTransformer,
    nullable: true,
  })
  rate: number;

  @AutoMap()
  @Column({
    type: 'numeric',
    precision: VALIDATIONS.INVOICE_TOTAL.ENTITY.AMOUNT.PRECISION,
    scale: VALIDATIONS.INVOICE_TOTAL.ENTITY.AMOUNT.SCALE,
    transformer: FloatTransformer,
  })
  amount: number;

  order: number;

  invoiceTotalsTax?: InvoiceTotal[];
}
