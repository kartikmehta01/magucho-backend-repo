import { Entity, Column, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { UserRoleCompany } from '../../user/entities/user-role-company.entity';
import { Tables } from '../../../database/tables.enum';
import {
  CompanyBankAccount,
  CompanyContact,
  Experience,
  Product,
  Training,
  VendorRequest,
} from '../../../modules/entities';
import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import { SCHEMA_VALIDATIONS as CompanyValidations } from '../constants';
import { CompanyAddress } from './company-address.entity';
import { PublicFileDto } from '../../../common/dtos/file.dto';
import { OrganizationType } from '../../../common/types/organization.type';
import { CompanyVerification } from './company-verification.entity';
import { VerificationStatus } from '../../../common/types/kyc.type';
import { FloatTransformer } from '../../../common/types/float.transformer';

@Entity({ name: Tables.Companies })
export class Company extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: CompanyValidations.COMPANY.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.DISPLAY_NAME.MAX,
    default: '',
  })
  displayName: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.DESCRIPTION.MAX,
    nullable: true,
  })
  description: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.WEBSITE.MAX,
    nullable: true,
  })
  website: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.GST_NUMBER.MAX,
    nullable: true,
  })
  gstNumber: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.PAN_NUMBER.MAX,
    nullable: true,
  })
  panNumber: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.BUSINESS_INDUSTRY.MAX,
    nullable: true,
  })
  businessIndustry: string;

  @AutoMap()
  @Column({ unique: true, length: CompanyValidations.COMPANY.ENTITY.EMAIL.MAX })
  email: string;

  @AutoMap()
  @Column({ type: 'bool', default: true })
  isActive: boolean;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: Validations.ASSET.AVG_RATING.ENTITY.PRECISION,
    scale: Validations.ASSET.AVG_RATING.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  avgRating: number;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  logo: PublicFileDto;

  @AutoMap()
  @Column({ length: Validations.PHONE.COUNTRY_CODE.MAX, nullable: true })
  countryCode: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.NUMBER.MAX, nullable: true })
  contactNumber: string;

  @AutoMap()
  @Column({ unique: true })
  slug: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.ORG_TYPE.MAX,
    default: OrganizationType.COMPANY_PARTNERSHIP,
  })
  organizationType: OrganizationType;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isApproved: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isIdentityVerified: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isAddressVerified: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isPhoneVerified: boolean;

  @AutoMap()
  @Column({ length: 50, default: VerificationStatus.NOT_STARTED })
  kycStatus: VerificationStatus;

  @AutoMap()
  @Column({
    length: Validations.UPLOAD_FILE.BASE_PATH.ENTITY.MAX,
    nullable: true,
  })
  signatureBasePath: string;

  @AutoMap()
  @Column({
    length: Validations.UPLOAD_FILE.FILE_NAME.ENTITY.MAX,
    nullable: true,
  })
  signatureFileName: string;

  @AutoMap()
  @Column({ type: 'timestamptz', nullable: true })
  memberSince: Date;

  @OneToMany(() => UserRoleCompany, (urc) => urc.company)
  userRoleCompanies: UserRoleCompany[];

  @OneToMany(() => Product, (product) => product.company)
  products: Product[];

  @OneToMany(() => Training, (training) => training.company)
  trainings: Training[];

  @OneToMany(() => Experience, (experience) => experience.company)
  experiences: Experience[];

  @AutoMap()
  @OneToMany(() => CompanyAddress, (addresses) => addresses.company, {
    cascade: true,
  })
  addresses: CompanyAddress[];

  @AutoMap()
  @OneToMany(() => CompanyContact, (contact) => contact.company, {
    cascade: true,
  })
  contacts: CompanyContact[];

  @AutoMap()
  @OneToMany(
    () => CompanyVerification,
    (verifications) => verifications.company,
    {
      cascade: true,
    },
  )
  verifications: CompanyVerification[];

  @OneToOne(() => VendorRequest, (request) => request.company)
  vendorRequest: VendorRequest;

  @AutoMap()
  @OneToMany(() => CompanyBankAccount, (bankAccount) => bankAccount.company)
  bankAccounts: CompanyBankAccount[];
}
