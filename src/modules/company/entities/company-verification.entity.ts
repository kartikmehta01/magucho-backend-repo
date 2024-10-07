import { AutoMap } from '@automapper/classes';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { Company } from './company.entity';
import {
  KycStep,
  KycType,
  VerificationStatus,
} from '../../../common/types/kyc.type';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';

@Entity({ name: Tables.CompanyVerification })
@Unique(['companyId', 'verificationType'])
export class CompanyVerification extends AbstractEntity {
  @Index()
  @AutoMap()
  @ManyToOne(() => Company, (company) => company.verifications)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  @AutoMap()
  @Column()
  verificationType: KycType;

  @AutoMap()
  @Column()
  verificationStep: KycStep;

  @AutoMap()
  @Column()
  verificationStatus: VerificationStatus;

  @AutoMap()
  @Column({ length: VALIDATIONS.COMPANY.ENTITY.VERIFICATION_ID.MAX })
  idNumber: string;

  @AutoMap()
  @Column({ type: 'int' })
  count: number;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  metaData: any;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isAdminOverride: boolean;
}
