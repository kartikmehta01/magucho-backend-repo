import { AutoMap } from '@automapper/classes';
import { BookingTotalType } from 'src/common/types/booking-total.type';

export class BookingTotalDto {
  @AutoMap()
  id?: string;

  @AutoMap()
  bookingId: string;

  @AutoMap()
  type: BookingTotalType;

  @AutoMap()
  description: string;

  @AutoMap()
  rate?: number;

  @AutoMap()
  amount: number;

  @AutoMap()
  billerId: string;
}
