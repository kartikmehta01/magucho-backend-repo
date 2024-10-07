import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { UserRoleCompany } from './user-role-company.entity';
import { Tables } from '../../../database/tables.enum';
import {
  Booking,
  SupportRequest,
  UserAddress,
  UserReview,
  VendorRequest,
} from '../../../modules/entities';
import { AuthType } from '../../../authentication/dto/auth-data';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import { PublicFileDto } from '../../../common/dtos/file.dto';
import { UserDetails } from './user-details.entity';
import { VerificationStatus } from '../../../common/types/kyc.type';
import { FloatTransformer } from '../../../common/types/float.transformer';

@Entity({ name: Tables.Users })
export class User extends AbstractEntity {
  @AutoMap()
  @Column({ nullable: true, type: 'uuid' })
  createdById: string;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @AutoMap()
  @Column({ nullable: true, type: 'uuid' })
  updatedById: string;

  @AutoMap()
  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by_id' })
  updatedBy: User;

  @AutoMap()
  @Column({ unique: true, length: Validations.USER.EMAIL.ENTITY.MAX })
  email: string;

  // TODO -> Before Production. Remove nullable: true from username
  @AutoMap()
  @Column({ unique: true, nullable: true })
  userName: string;

  @AutoMap()
  @Column({ length: Validations.USER.NAME.ENTITY.MAX })
  firstName: string;

  @AutoMap()
  @Column({ length: Validations.USER.NAME.ENTITY.MAX, nullable: true })
  lastName: string;

  @AutoMap()
  @Column({ type: 'date', nullable: true })
  dateOfBirth: Date;

  @AutoMap()
  @Column({ nullable: true, length: Validations.USER.PASSWORD.ENTITY.MAX })
  password: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.COUNTRY_CODE.MAX, nullable: true })
  countryCode: string;

  @AutoMap()
  @Column({ length: Validations.PHONE.NUMBER.MAX, nullable: true })
  contactNumber: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isEmailVerified: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isPhoneVerified: boolean;

  @AutoMap()
  @Column({ default: AuthType.Password })
  authType: AuthType;

  @AutoMap()
  @Column({
    length: Validations.USER.PASSWORD_RESET_TOKEN.ENTITY.MAX,
    nullable: true,
  })
  passwordResetToken: string;

  @AutoMap()
  @Column({ type: 'jsonb', default: {} })
  profilePic: PublicFileDto;

  @AutoMap()
  @Column({ type: 'bool', default: true })
  isActive: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isIdentityVerified: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isAddressVerified: boolean;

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
  @Column({ default: Validations.ASSET_RATING.SUM.DEFAULT })
  ratingsSum: number;

  @AutoMap()
  @Column({ default: Validations.ASSET_RATING.COUNT.DEFAULT })
  ratingsCount: number;

  // @VirtualColumn({
  //   type: 'decimal',
  //   transformer: FloatTransformer,
  //   query: (alias: string) =>
  //     `ROUND(COALESCE(CAST(${alias}."ratings_sum" AS DECIMAL) / NULLIF(${alias}."ratings_count", 0), 0), 2)`,
  // })
  // avgRatingVirtual: number;

  @AutoMap()
  @Column({
    length: Validations.USER.VERIFICATION_STATUS.ENTITY.MAX,
    default: VerificationStatus.NOT_STARTED,
  })
  kycStatus: VerificationStatus;

  @AutoMap()
  @Column({ type: 'smallint', default: 0 })
  trustCirclesCompleted: number;

  @AutoMap()
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  joiningDate: Date;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isVendor: boolean;

  @OneToMany(() => UserRoleCompany, (urc) => urc.user, { cascade: true })
  userRoleCompanies: UserRoleCompany[];

  @OneToMany(() => SupportRequest, (request) => request.user)
  supportRequests: SupportRequest[];

  @OneToOne(() => VendorRequest, (request) => request.vendor)
  vendorRequest?: VendorRequest;

  @OneToOne(() => UserDetails, (ud) => ud.user, { cascade: true })
  userDetails: UserDetails;

  @AutoMap()
  @OneToMany(() => UserReview, (userReviews) => userReviews.user, {
    cascade: true,
  })
  userReviews: UserReview[];

  @AutoMap()
  @OneToMany(() => UserAddress, (addresses) => addresses.user, {
    cascade: true,
  })
  addresses: UserAddress[];

  @AutoMap()
  @OneToMany(() => Booking, (booking) => booking.user, {
    cascade: true,
  })
  bookings: Booking[];
}
