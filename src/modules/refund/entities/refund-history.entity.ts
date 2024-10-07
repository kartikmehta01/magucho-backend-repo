import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { RefundStatusType } from '../../../common/types/refund-status.type';
import { Refund } from './refund.entity';
import { AbstractHistoryEntity } from '../../../common/entities/abstract.history.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { RefundError } from 'src/modules/razorpay/dto/rp-refund-error-response.dto';

@Entity({ name: Tables.RefundHistory })
export class RefundHistory extends AbstractHistoryEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => Refund)
  @JoinColumn({ name: 'refund_id' })
  refund: Refund;

  @AutoMap()
  @Column({ type: 'uuid' })
  refundId: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.REFUND_HISTORY.STATUS.ENTITY.MAX })
  status: RefundStatusType;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  metaData: { error: RefundError } | {};
}
