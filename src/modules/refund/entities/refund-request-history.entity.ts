import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { SCHEMA_VALIDATIONS } from '../constants';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { RefundRequest } from './refund-request.entity';
import { RefundRequestStatus } from '../../../common/types/refund-request-status';
import { Role } from '../../../common/types/role';
import { AbstractHistoryEntity } from '../../../common/entities/abstract.history.entity';

@Entity({ name: Tables.RefundRequestHistory })
export class RefundRequestHistory extends AbstractHistoryEntity {
  @AutoMap()
  @Column({ length: VALIDATIONS.USER.ROLE.ENTITY.MAX })
  createdByRole: Role;

  @Index()
  @AutoMap()
  @ManyToOne(() => RefundRequest)
  @JoinColumn({ name: 'refund_request_id' })
  refundRequest: RefundRequest;

  @AutoMap()
  @Column({ type: 'uuid' })
  refundRequestId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.REFUND_REQUEST.STATUS.ENTITY.MAX })
  status: RefundRequestStatus;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.REFUND_REQUEST.MESSAGE.ENTITY.MAX,
    nullable: true,
  })
  message: string;
}
