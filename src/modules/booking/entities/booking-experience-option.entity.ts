import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { ExperiencePriceOption } from '../../../modules/entities';
import { AutoMap } from '@automapper/classes';
import { ExperienceCustomPrice } from '../../../modules/experience/entities/experience-custom-price.entity';
import { BookingOption } from './booking-option.entity';

@Entity({ name: Tables.BookingExperienceOption })
@Unique(['bookingId', 'priceOptionId'])
export class BookingExperienceOption extends BookingOption {
  @ManyToOne(() => ExperienceCustomPrice)
  @JoinColumn({ name: 'custom_price_id' })
  customPrice: ExperienceCustomPrice;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  customPriceId: string;

  @ManyToOne(() => ExperiencePriceOption)
  @JoinColumn({ name: 'price_option_id' })
  priceOption: ExperiencePriceOption;

  @AutoMap()
  @Column({ type: 'uuid' })
  priceOptionId: string;
}
