import { Role } from './role';

export enum BookingStatusType {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  STARTED = 'STARTED',
  COMPLETED = 'COMPLETED',
  // TODO: Expire Booking through cron job
  NO_SHOW = 'NO_SHOW',
  FAILED = 'FAILED',
}

export enum BookingInvoiceStatusType {
  PENDING = 'PENDING',
  GENERATED = 'GENERATED',
  FAILED = 'FAILED',
}

export class InvoiceProcessDetails {
  processId: string;
  processError: string;
}

export const ALLOWED_BOOKING_STATUS = Object.keys(BookingStatusType).map(
  (action) => BookingStatusType[action],
) as BookingStatusType[];

const roleStatusMapping: Record<Role, BookingStatusType[]> = {
  ADMIN: [BookingStatusType.CANCELLED, BookingStatusType.FAILED],
  VENDOR: [
    BookingStatusType.CONFIRMED,
    BookingStatusType.CANCELLED,
    BookingStatusType.STARTED,
    BookingStatusType.COMPLETED,
  ],
  CUSTOMER: [
    BookingStatusType.CANCELLED,
    BookingStatusType.COMPLETED,
    BookingStatusType.FAILED,
  ],
  ADMIN_ASSOCIATE: [],
  VENDOR_ASSOCIATE: [],
};

const statusUpdateMapping: Record<BookingStatusType, BookingStatusType[]> = {
  PENDING: [
    BookingStatusType.CONFIRMED,
    BookingStatusType.CANCELLED,
    BookingStatusType.NO_SHOW,
    BookingStatusType.FAILED,
  ],
  CONFIRMED: [
    BookingStatusType.STARTED,
    BookingStatusType.CANCELLED,
    BookingStatusType.NO_SHOW,
  ],
  // TODO: STARTED should not be moved --> CANCELLED. Remove it from the array.
  STARTED: [BookingStatusType.COMPLETED, BookingStatusType.CANCELLED],
  COMPLETED: [],
  NO_SHOW: [BookingStatusType.COMPLETED],
  CANCELLED: [],
  FAILED: [],
};

export function isBookingStatusAllowedForUpdate(
  currentStatus: BookingStatusType,
  updateStatus: BookingStatusType,
): boolean {
  const allowedStatuses = statusUpdateMapping[currentStatus];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(updateStatus);
}

export function isBookingStatusAllowedForRole(
  role: Role,
  status: BookingStatusType,
): boolean {
  const allowedStatuses = roleStatusMapping[role];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(status);
}
