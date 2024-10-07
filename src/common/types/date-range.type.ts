import { BadRequestException } from '@nestjs/common';
import { ListItem } from './common.type';

export enum BookingDateRange {
  LAST_30_DAYS = 'D30',
  PAST_3_MONTHS = 'M3',
  PAST_6_MONTHS = 'M6',
  CUSTOM = 'CUSTOM',
}
export enum ScheduleDateRange {
  PAST = 'PAST',
  UPCOMING = 'UPCOMING',
  ONGOING = 'ONGOING',
  CUSTOM = 'CUSTOM',
}

export enum DateType {
  START_DATE = 'START_DATE',
  END_DATE = 'END_DATE',
  BOOKING_DATE = 'BOOKING_DATE',
}
export function getStartDateFromLimit(range: BookingDateRange): Date {
  const currentDate = new Date();

  switch (range) {
    case BookingDateRange.LAST_30_DAYS:
      currentDate.setDate(currentDate.getDate() - 30);
      break;
    case BookingDateRange.PAST_3_MONTHS:
      currentDate.setMonth(currentDate.getMonth() - 3);
      break;
    case BookingDateRange.PAST_6_MONTHS:
      currentDate.setMonth(currentDate.getMonth() - 6);
      break;
    default:
      throw new BadRequestException('Invalid date range');
  }

  return currentDate;
}

export const BookingDateRangeList: ListItem<BookingDateRange>[] = [
  { value: BookingDateRange.LAST_30_DAYS, label: 'Last 30 Days' },
  { value: BookingDateRange.PAST_3_MONTHS, label: 'Past 3 Months' },
  { value: BookingDateRange.PAST_6_MONTHS, label: 'Past 6 Months' },
  { value: BookingDateRange.CUSTOM, label: 'CUSTOM' },
];

export const ScheduleDateRangeList: ListItem<ScheduleDateRange>[] = [
  { value: ScheduleDateRange.PAST, label: 'Past' },
  { value: ScheduleDateRange.UPCOMING, label: 'Upcoming' },
  { value: ScheduleDateRange.ONGOING, label: 'Ongoing' },
  { value: ScheduleDateRange.CUSTOM, label: 'CUSTOM' },
];
