import { AutoMap } from '@automapper/classes';
import { BookingStatusType } from 'src/common/types/booking-status.type';

export class BookingHistoryDto {
  @AutoMap()
  id: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  createdById: string;

  @AutoMap()
  bookingId: string;

  @AutoMap()
  orderHistoryId: string;

  @AutoMap()
  bookingStatus: BookingStatusType;

  @AutoMap()
  remarks: string;

  @AutoMap()
  notify: boolean;

  @AutoMap()
  fullName: string;

  @AutoMap()
  email: string;
}
