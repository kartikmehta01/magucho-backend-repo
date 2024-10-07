import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Check,
  OneToOne,
  Index,
} from 'typeorm';
import { Location as LocationDto } from '../../../common/dtos/location.dto';
import {
  Company,
  Category,
  TrainingWishlist,
  TrainingPriceOption,
  TrainingSlotOption,
  TrainingSchedule,
  TaxSlab,
  TrainingStatusHistory,
} from '../../entities';
import { Tables } from '../../../database/tables.enum';
import { ListingStatus } from '../../../common/types/listing-status';
import { AutoMap } from '@automapper/classes';
import { Range } from 'pg-range';
import { DateRangeTransformer } from '../../../common/types/date-range';
import { TrainingImage } from './training-image.entity';
import { TrainingInfoSection } from './training-info-section.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { TrainingDoc } from './training-doc.entity';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { TrainingLocation } from './training-location.entity';
import { TrainingReview } from './training-review.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { TrainingReferral } from './training-referral.entity';
import { TrainingRefundPolicy } from './training-refund-policy.entity';

@Entity({ name: Tables.Trainings })
@Check('"booking_price" > 0')
@Check('"quantity" > 0')
@Check('"commission" >=0 and "commission"<=100')
export class Training extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.NAME.ENTITY.MAX })
  name: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.DESCRIPTION.ENTITY.MAX })
  description: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.SHORT_DESCRIPTION.ENTITY.MAX })
  shortDescription: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Company, (company) => company.trainings)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  @Index()
  @ManyToOne(() => Category, (cat) => cat.trainings)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @AutoMap()
  @Column({ type: 'uuid' })
  categoryId: string;

  @AutoMap()
  @OneToMany(() => TrainingImage, (trainingImages) => trainingImages.training, {
    cascade: true,
  })
  images: TrainingImage[];

  @AutoMap()
  @OneToMany(
    () => TrainingReview,
    (trainingReviews) => trainingReviews.training,
    { cascade: true },
  )
  // TODO: Make this generic name reviews
  trainingReviews: TrainingReview[];

  @AutoMap()
  @OneToMany(
    () => TrainingInfoSection,
    (trainingInfoSections) => trainingInfoSections.training,
    { cascade: true },
  )
  infoSections: TrainingInfoSection[];

  @AutoMap()
  @Column('text', { array: true, default: [] })
  tags: string[];

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  bookingPrice: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    transformer: FloatTransformer,
    nullable: true,
  })
  minimumPrice: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    transformer: FloatTransformer,
    nullable: true,
  })
  maximumPrice: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.COMMISSION.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.COMMISSION.ENTITY.SCALE,
    transformer: FloatTransformer,
    nullable: true,
  })
  commission: number;

  @ManyToOne(() => TaxSlab, (slab) => slab.trainings)
  @JoinColumn({ name: 'tax_slab_id' })
  taxSlab: TaxSlab;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  taxSlabId: string;

  @AutoMap()
  @Column({
    type: 'daterange',
    transformer: DateRangeTransformer,
    nullable: true,
  })
  dateRange: Range<Date>;

  @AutoMap()
  @Column({ type: 'smallint' })
  quantity: number;

  @OneToOne(() => TrainingLocation, (location) => location.training, {
    cascade: true,
  })
  primaryLocation: TrainingLocation;

  @AutoMap()
  @Column({ type: 'jsonb', default: [] })
  locationList?: LocationDto[];

  @AutoMap()
  @OneToMany(() => TrainingDoc, (trainingDoc) => trainingDoc.training, {
    cascade: true,
  })
  documents?: TrainingDoc[];

  @AutoMap()
  @Column({ unique: true })
  slug: string;

  @AutoMap()
  @Column({ type: 'smallint' })
  displayPriority: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.AVG_RATING.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.AVG_RATING.ENTITY.SCALE,
    default: 0.0,
    transformer: FloatTransformer,
  })
  avgRating: number;

  @AutoMap()
  @Column({ default: 0 })
  ratingsSum: number;

  @AutoMap()
  @Column({ default: 0 })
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
    length: VALIDATIONS.ASSET.REFUND_REMARKS.ENTITY.MAX,
    nullable: true,
  })
  refundRemarks: string;

  @AutoMap()
  @Column()
  status: ListingStatus;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isRequestOnly: boolean;

  @AutoMap()
  @Column({ nullable: true })
  referralCode: string;

  @AutoMap()
  @Column({ type: 'bool', nullable: true })
  isRefundable: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isApproved: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isMultiday: boolean;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isRecurring: boolean;

  @AutoMap()
  @Column({ type: 'smallint', default: 1 })
  duration: number;

  @AutoMap()
  @Column({ type: 'timestamptz', nullable: true })
  listingDate: Date;

  @AutoMap()
  @OneToMany(() => TrainingWishlist, (wl) => wl.training, {
    cascade: true,
  })
  wishlist: TrainingWishlist[];

  @AutoMap()
  @OneToMany(
    () => TrainingReferral,
    (trainingReferrals) => trainingReferrals.training,
    { cascade: true },
  )
  // TODO: Make this generic name referrals
  trainingReferrals: TrainingReferral[];

  @AutoMap()
  @OneToMany(() => TrainingPriceOption, (option) => option.training, {
    cascade: true,
  })
  priceOptions: TrainingPriceOption[];

  @OneToMany(() => TrainingSlotOption, (option) => option.training, {
    cascade: true,
  })
  slotOptions: TrainingSlotOption[];

  @OneToMany(() => TrainingSchedule, (schedule) => schedule.training, {
    cascade: true,
  })
  schedule: TrainingSchedule[];

  @OneToMany(() => TrainingRefundPolicy, (policy) => policy.training, {
    cascade: true,
  })
  refundPolicies: TrainingRefundPolicy[];

  @OneToMany(() => TrainingStatusHistory, (history) => history.training, {
    cascade: true,
  })
  statusHistory: TrainingStatusHistory[];
}
