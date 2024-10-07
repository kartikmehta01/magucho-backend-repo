import { AutoMap } from '@automapper/classes';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { KycStep, VerificationStatus } from '../../../common/types/kyc.type';

@Entity({ name: Tables.PhoneVerification })
export class PhoneVerification {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.COUNTRY_CODE.MAX })
  countryCode: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.NUMBER.MAX })
  contactNumber: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.KYC.VERIFICATION_STEP.MAX })
  verificationStep: KycStep;

  @AutoMap()
  @Column({ length: VALIDATIONS.KYC.VERIFICATION_STATUS.MAX })
  verificationStatus: VerificationStatus;

  @AutoMap()
  @Column({ type: 'timestamptz', nullable: true })
  expireAt: Date;

  @AutoMap()
  @Column({ default: VALIDATIONS.KYC.COUNT.DEFAULT })
  count: number;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  metaData: any;
}
