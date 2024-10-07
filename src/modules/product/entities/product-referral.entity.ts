import { AutoMap } from '@automapper/classes';
import { Product, User } from '../../entities';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../../common/constants';
import { ReferralSourceType } from '../../../common/types/referral-source.type';
import { ReferralRequestStatus } from '../../../common/types/referral-request-status';

@Entity({ name: Tables.ProductReferral })
@Unique(['email', 'productId'])
export class ProductReferral extends AbstractAuditableEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  userId: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.USER.EMAIL.ENTITY.MAX })
  email: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @AutoMap()
  @Column({ type: 'uuid' })
  productId: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.ASSET_REFERRAL.MESSAGE.ENTITY.MAX,
    nullable: true,
  })
  message: string;

  @AutoMap()
  @Column()
  source: ReferralSourceType;

  @AutoMap()
  @Column()
  requestStatus: ReferralRequestStatus;
}
