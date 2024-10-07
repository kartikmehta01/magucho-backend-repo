import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { BookingTotalType } from '../../../common/types/booking-total.type';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { Refund } from '../../entities';
import { FloatTransformer } from '../../../common/types/float.transformer';

@Entity({ name: Tables.RefundTotal })
export class RefundTotal extends AbstractEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => Refund)
  @JoinColumn({ name: 'refund_id' })
  refund: Refund;

  @AutoMap()
  @Column({ type: 'uuid' })
  refundId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.REFUND_TOTAL.ENTITY.TYPE.MAX })
  type: BookingTotalType;

  @AutoMap()
  @Column({ length: VALIDATIONS.REFUND_TOTAL.ENTITY.DESCRIPTION.MAX })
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
    precision: VALIDATIONS.REFUND_TOTAL.ENTITY.AMOUNT.PRECISION,
    scale: VALIDATIONS.REFUND_TOTAL.ENTITY.AMOUNT.SCALE,
    transformer: FloatTransformer,
  })
  amount: number;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  billerId: string;
}
