import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { Company } from './company.entity';
import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as CompanyValidations } from '../constants';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';

@Entity({ name: Tables.CompanyContact })
@Unique(['companyId', 'name'])
export class CompanyContact extends AbstractAuditableEntity {
  @Index()
  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  @AutoMap()
  @Column({ length: CompanyValidations.COMPANY_CONTACT.ENTITY.NAME.MAX })
  name: string;

  @AutoMap()
  @Column({
    length: CompanyValidations.COMPANY.ENTITY.EMAIL.MAX,
    nullable: true,
  })
  email: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.COUNTRY_CODE.MAX })
  countryCode: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.NUMBER.MAX })
  contactNumber: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isEmailVerified: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isPhoneVerified: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isAdmin: boolean;
}
