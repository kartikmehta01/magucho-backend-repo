import {
  Column,
  Entity,
  Index,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Tables } from 'src/database/tables.enum';
import { VendorRequestStatus } from '../../../common/types/vendor-request-status';
import { Company, User } from '../../../modules/entities';
import { SCHEMA_VALIDATIONS } from '../constants';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { OrganizationType } from '../../../common/types/organization.type';

@Entity({ name: Tables.VendorRequests })
export class VendorRequest extends AbstractEntity {
  @AutoMap()
  @Column({
    // unique: true,
    length: SCHEMA_VALIDATIONS.VENDOR_REQUEST.ENTITY.EMAIL.MAX,
  })
  email: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.VENDOR_REQUEST.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.PHONE.COUNTRY_CODE.MAX, nullable: true })
  countryCode: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.PHONE.NUMBER.MAX, nullable: true })
  contactNumber: string;

  @AutoMap()
  @Column({ length: SCHEMA_VALIDATIONS.VENDOR_REQUEST.ENTITY.DESCRIPTION.MAX })
  description: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.VENDOR_REQUEST.ENTITY.WEBSITE.MAX,
    nullable: true,
  })
  website: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.VENDOR_REQUEST.ENTITY.BUSINESS_INDUSTRY.MAX,
  })
  businessIndustry: string;

  @AutoMap()
  @Column({ default: VendorRequestStatus.NEW })
  status: VendorRequestStatus;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  companyId: string;

  @Index()
  @AutoMap()
  @OneToOne(() => Company, {
    cascade: true,
  })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  vendorId: string;

  @Index()
  @AutoMap()
  @OneToOne(() => User)
  @JoinColumn({ name: 'vendor_id' })
  vendor: User;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.VENDOR_REQUEST.ENTITY.ORG_TYPE.MAX,
    default: OrganizationType.COMPANY_PARTNERSHIP,
  })
  organizationType: OrganizationType;
}
