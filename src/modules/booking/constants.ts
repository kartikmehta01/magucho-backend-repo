import { BookingStatusType } from '../../common/types/booking-status.type';

export const SCHEMA_VALIDATIONS = {
  BOOKING_HISTORY: {
    ENTITY: {
      REMARKS: { MAX: 250 },
    },
    DTO: {
      REMARKS: { MIN: 5, MAX: 250 },
    },
  },
  BOOKING_TOTAL: {
    ENTITY: {
      DESCRIPTION: { MAX: 100 },
      TYPE: { MAX: 50 },
      AMOUNT: { PRECISION: 15, SCALE: 4 },
    },
  },
  BOOKING_STATUS_TYPE: {
    ENTITY: { MAX: 50 },
  },
};

export const BOOKING_MESSAGE = {
  CANCELLED: 'Booking Cancelled Successfully',
};

export const MESSAGE_MAP = {
  BOOKING_STATUS: {
    [BookingStatusType.STARTED]: 'Booking Status Updated: Marked as Present',
    [BookingStatusType.COMPLETED]: 'Booking Completed Successfully',
  },
};
