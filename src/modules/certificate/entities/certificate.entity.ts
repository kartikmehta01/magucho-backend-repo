import {
  Entity,
  Column,
  OneToOne,
  JoinColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Booking, User } from '../../entities';
import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS as CompanyValidations } from '../../company/constants';
import { SCHEMA_VALIDATIONS as CertificateValidations } from '../constants';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { AssetType } from '../../../common/types/asset.type';

@Entity({ name: Tables.Certificates })
export class Certificate extends AbstractAuditableEntity {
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
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @AutoMap()
  @Column({ type: 'uuid' })
  bookingId: string;

  @AutoMap()
  @Column({ type: 'uuid' })
  assetId: string;

  @AutoMap()
  @Column({ unique: true })
  certificateNumber: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.USER.FULL_NAME.ENTITY.MAX })
  fullName: string;

  @AutoMap()
  @Column({ length: CompanyValidations.COMPANY.ENTITY.NAME.MAX })
  companyName: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.NAME.ENTITY.MAX })
  assetName: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.ASSET_TYPE.ENTITY.MAX })
  assetType: AssetType;

  @AutoMap()
  @Column({
    length: CertificateValidations.CERTIFICATE.ENTITY.REMARKS.MAX,
    nullable: true,
  })
  remarks: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isPublic: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isDownloadable: boolean;

  @AutoMap()
  @Column({ length: VALIDATIONS.UPLOAD_FILE.BASE_PATH.ENTITY.MAX })
  basePath: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.UPLOAD_FILE.FILE_NAME.ENTITY.MAX })
  fileName: string;
}
