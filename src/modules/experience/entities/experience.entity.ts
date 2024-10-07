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
  ExperienceWishlist,
  ExperiencePriceOption,
  ExperienceSlotOption,
  ExperienceSchedule,
  TaxSlab,
  ExperienceStatusHistory,
} from '../../entities';
import { Tables } from '../../../database/tables.enum';
import { ListingStatus } from '../../../common/types/listing-status';
import { AutoMap } from '@automapper/classes';
import { Range } from 'pg-range';
import { DateRangeTransformer } from '../../../common/types/date-range';
import { ExperienceImage } from './experience-image.entity';
import { ExperienceInfoSection } from './experience-info-section.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { ExperienceDoc } from './experience-doc.entity';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { ExperienceLocation } from './experience-location.entity';
import { ExperienceReview } from './experience-review.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { ExperienceReferral } from './experience-referral.entity';
import { ExperienceRefundPolicy } from './experience-refund-policy.entity';

@Entity({ name: Tables.Experiences })
@Check('"booking_price" > 0')
@Check('"commission" >=0 and "commission"<=100')
export class Experience extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.NAME.ENTITY.MAX })
  name: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.ASSET.DESCRIPTION.ENTITY.MAX })
  description: string;

  @AutoMap()
  @Column({
    length: VALIDATIONS.ASSET.SHORT_DESCRIPTION.ENTITY.MAX,
  })
  shortDescription: string;

  @Index()
  @AutoMap()
  @ManyToOne(() => Company, (company) => company.experiences)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  @Index()
  @ManyToOne(() => Category, (category) => category.experiences)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @AutoMap()
  @Column({ type: 'uuid' })
  categoryId: string;

  @AutoMap()
  @OneToMany(
    () => ExperienceImage,
    (experienceImages) => experienceImages.experience,
    {
      cascade: true,
    },
  )
  images: ExperienceImage[];

  @AutoMap()
  @OneToMany(
    () => ExperienceReview,
    (experienceReviews) => experienceReviews.experience,
    { cascade: true },
  )
  experienceReviews: ExperienceReview[];

  @AutoMap()
  @OneToMany(
    () => ExperienceInfoSection,
    (experienceInfoSections) => experienceInfoSections.experience,
    { cascade: true },
  )
  infoSections: ExperienceInfoSection[];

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

  @ManyToOne(() => TaxSlab, (slab) => slab.experiences)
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

  @OneToOne(() => ExperienceLocation, (location) => location.experience, {
    cascade: true,
  })
  primaryLocation: ExperienceLocation;

  @AutoMap()
  @Column({ type: 'jsonb', default: [] })
  locationList?: LocationDto[];

  @AutoMap()
  @OneToMany(() => ExperienceDoc, (experienceDoc) => experienceDoc.experience, {
    cascade: true,
  })
  documents?: ExperienceDoc[];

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
  @OneToMany(() => ExperienceWishlist, (wl) => wl.experience, {
    cascade: true,
  })
  wishlist: ExperienceWishlist[];

  @AutoMap()
  @OneToMany(
    () => ExperienceReferral,
    (experienceReferrals) => experienceReferrals.experience,
    { cascade: true },
  )
  experienceReferrals: ExperienceReferral[];

  @OneToMany(() => ExperiencePriceOption, (option) => option.experience, {
    cascade: true,
  })
  priceOptions: ExperiencePriceOption[];

  @OneToMany(() => ExperienceSlotOption, (option) => option.experience, {
    cascade: true,
  })
  slotOptions: ExperienceSlotOption[];

  @OneToMany(() => ExperienceSchedule, (schedule) => schedule.experience, {
    cascade: true,
  })
  schedule: ExperienceSchedule[];

  @OneToMany(() => ExperienceRefundPolicy, (policy) => policy.experience, {
    cascade: true,
  })
  refundPolicies: ExperienceRefundPolicy[];

  @OneToMany(() => ExperienceStatusHistory, (history) => history.experience, {
    cascade: true,
  })
  statusHistory: ExperienceStatusHistory[];
}
