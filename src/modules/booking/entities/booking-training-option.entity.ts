import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { Tables } from '../../../database/tables.enum';
import { TrainingPriceOption } from '../../../modules/entities';
import { AutoMap } from '@automapper/classes';
import { TrainingCustomPrice } from '../../../modules/training/entities/training-custom-price.entity';
import { BookingOption } from './booking-option.entity';

@Entity({ name: Tables.BookingTrainingOption })
@Unique(['bookingId', 'priceOptionId'])
export class BookingTrainingOption extends BookingOption {
  @ManyToOne(() => TrainingCustomPrice)
  @JoinColumn({ name: 'custom_price_id' })
  customPrice: TrainingCustomPrice;

  @AutoMap()
  @Column({ type: 'uuid', nullable: true })
  customPriceId: string;

  @ManyToOne(() => TrainingPriceOption)
  @JoinColumn({ name: 'price_option_id' })
  priceOption: TrainingPriceOption;

  @AutoMap()
  @Column({ type: 'uuid' })
  priceOptionId: string;
}
