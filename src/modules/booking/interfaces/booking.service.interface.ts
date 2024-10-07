// import { CreateBookingDto } from '../dto/create-booking.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { BookingDto } from '../dtos/booking.dto';
import { BookingFilterDto } from 'src/common/dtos/booking-filter.dto';
import { BookingBaseFilterDto } from 'src/common/dtos/booking-base-filter.dto';
import { BookingDateRange } from 'src/common/types/date-range.type';
import { UpdateBookingStatusDto } from '../dtos/update-booking-status.dto';
import { Booking } from '../entities/booking.entity';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { AssetType } from 'src/common/types/asset.type';
import { BookingExperienceSchedule } from '../entities/booking-experience-schedule.entity';
import { BookingTrainingSchedule } from '../entities/booking-training-schedule.entity';
import { CancellationQuoteDto } from '../dtos/cancellation-quote.dto';
import { BookingSchedule } from '../entities/booking-schedule.entity';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

export interface BookingServiceInterface {
  create(data: BookingDto, userId: string): Promise<BookingDto>;
  getBookingDetails(bookingId: string, user: AuthPayload): Promise<BookingDto>;
  getBookingHistory(bookingId: string, user: AuthPayload): Promise<any>;
  getBookingSchedule(
    bookingId: string,
    assetType: AssetType,
  ): Promise<BookingSchedule>;
  getCancellationQuote(bookingId: string, user: AuthPayload): Promise<any>;
  cancelBooking(
    id: string,
    user: AuthPayload,
    cancellationQuote: CancellationQuoteDto,
  ): Promise<any>;
  revertBookedQuantity(bookings: Booking[]): Promise<any>;
  getPgPaymentId(bookingId: string): Promise<string>;
  getUserBookings(userId: string, filter: BookingFilterDto);
  getAllBookings(
    filter: BookingBaseFilterDto,
    companyId: string,
    dateRange?: BookingDateRange,
  ): Promise<PaginatedResponse<BookingDto>>;
  getAllBookingStatuses(): Promise<any>;
  updateBookingStatus(
    bookingId: string,
    updateBookingStatusDto: UpdateBookingStatusDto,
    updatedByUser: AuthPayload,
  ): Promise<string>;
  updateBookingStatusAndCreateHistory(
    bookingId: string,
    userId: string,
    status: BookingStatusType,
    remarks?: string,
  );
  getConfirmedBookings(
    scheduleIds: string[],
    assetType: AssetType,
  ): Promise<BookingExperienceSchedule[] | BookingTrainingSchedule[]>;

  updatePastUnmarkedBookings(data: SecretAuthDto);
}
