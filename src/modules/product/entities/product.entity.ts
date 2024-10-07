import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Check,
  Index,
} from 'typeorm';
import { Location as LocationDto } from '../../../common/dtos/location.dto';
import {
  Company,
  Category,
  ServiceLocation,
  ProductWishlist,
  ProductPriceOption,
  TaxSlab,
} from '../../entities';
import { Tables } from '../../../database/tables.enum';
import { ListingStatus } from '../../../common/types/listing-status';
import { AutoMap } from '@automapper/classes';
import { Range } from 'pg-range';
import { DateRangeTransformer } from '../../../common/types/date-range';
import { ProductImage } from './product-image.entity';
import { ProductInfoSection } from './product-info-section.entity';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { ProductDoc } from './product-doc.entity';
import { AbstractAuditableEntity } from '../../../common/entities/abstract.auditable.entity';
import { ProductServiceLocation } from './product-service-location.entity';
import { ProductReview } from './product-review.entity';
import { ProductSchedule } from './product-schedule.entity';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { ProductReferral } from './product-referral.entity';
import { ProductRefundPolicy } from './product-refund-policy.entity';

@Entity({ name: Tables.Products })
@Check('"base_price" > 0')
@Check('"commission" >=0 and "commission"<=100')
export class Product extends AbstractAuditableEntity {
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
  @ManyToOne(() => Company, (company) => company.products)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @AutoMap()
  @Column({ type: 'uuid' })
  companyId: string;

  @Index()
  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @AutoMap()
  @Column({ type: 'uuid' })
  categoryId: string;

  @AutoMap()
  @OneToMany(() => ProductImage, (productImages) => productImages.product, {
    cascade: true,
  })
  images: ProductImage[];

  @AutoMap()
  @OneToMany(() => ProductReview, (productReviews) => productReviews.product, {
    cascade: true,
  })
  productReviews: ProductReview[];

  @AutoMap()
  @OneToMany(
    () => ProductInfoSection,
    (productInfoSections) => productInfoSections.product,
    { cascade: true },
  )
  productInfoSections: ProductInfoSection[];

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
  basePrice: number;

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
    default: 10.0,
  })
  commission: number;

  @ManyToOne(() => TaxSlab, (slab) => slab.products)
  @JoinColumn({ name: 'tax_slab_id' })
  taxSlab: TaxSlab;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  taxSlabId: string;

  @AutoMap()
  @Column({ type: 'smallint' })
  minDays: number;

  @AutoMap()
  @Column({ type: 'smallint' })
  maxDays: number;

  @AutoMap()
  @Column({ type: 'smallint', default: 0 })
  turnAround: number;

  @AutoMap()
  @Column({ type: 'smallint', default: 0 })
  deliveryTime: number;

  @AutoMap()
  @Column({
    type: 'decimal',
    precision: VALIDATIONS.ASSET.PRICE.ENTITY.PRECISION,
    scale: VALIDATIONS.ASSET.PRICE.ENTITY.SCALE,
    nullable: true,
    transformer: FloatTransformer,
  })
  actualPrice: number;

  @AutoMap()
  @Column({
    nullable: true,
    type: 'daterange',
    transformer: DateRangeTransformer,
  })
  dateRange: Range<Date>;

  @AutoMap()
  @Column({ type: 'smallint' })
  quantity: number;

  @AutoMap()
  @Column({ type: 'jsonb', default: [] })
  locationList?: LocationDto[];

  @AutoMap()
  @OneToMany(() => ProductDoc, (productDoc) => productDoc.product, {
    cascade: true,
  })
  documents?: ProductDoc[];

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
  @Column({ default: VALIDATIONS.ASSET_RATING.SUM.DEFAULT })
  ratingsSum: number;

  @AutoMap()
  @Column({ default: VALIDATIONS.ASSET_RATING.COUNT.DEFAULT })
  ratingsCount: number;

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

  @Column({ type: 'bool', default: false })
  isApproved: boolean;

  @OneToMany(() => ProductServiceLocation, (psl) => psl.product, {
    cascade: true,
  })
  productServiceLocations: ProductServiceLocation[];

  @OneToMany(() => ProductSchedule, (schedule) => schedule.product, {
    cascade: true,
  })
  schedule: ProductSchedule[];

  @AutoMap()
  @OneToMany(() => ProductWishlist, (wl) => wl.product, {
    cascade: true,
  })
  wishlist: ProductWishlist[];

  @AutoMap()
  @OneToMany(
    () => ProductReferral,
    (productReferrals) => productReferrals.product,
    { cascade: true },
  )
  productReferrals: ProductReferral[];

  @AutoMap()
  @OneToMany(() => ProductPriceOption, (option) => option.product, {
    cascade: true,
  })
  priceOptions: ProductPriceOption[];

  @OneToMany(() => ProductRefundPolicy, (policy) => policy.product, {
    cascade: true,
  })
  refundPolicies: ProductRefundPolicy[];
}
