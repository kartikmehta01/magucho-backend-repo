import * as moment from 'moment-timezone';

// TODO: Move to dates helper
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getDatesBetween(startDate: Date, endDate: Date): Date[] {
  const dates = [];
  const currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return dates;
}

export function combineDateAndTime(date: Date, time: string): Date {
  const parsedDate = moment(
    moment(date).format('YYYY-MM-DD') + ' ' + time,
  ).toDate();
  return parsedDate;
}

export function getTimeDifference(a: Date, b: Date): number {
  return a.getTime() - b.getTime();
}

export function getDaysDifference(a: Date, b: Date): number {
  const diffTime = Math.abs(getTimeDifference(a, b));
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// general function to convert time to milliseconds
export function timeToMilliseconds(
  time: number,
  format: 'd' | 'h' | 'm',
): number {
  switch (format) {
    case 'd':
      return time * 24 * 60 * 60 * 1000;
    case 'h':
      return time * 60 * 60 * 1000;
    case 'm':
      return time * 60 * 1000;
  }
}

export function millisecondsToTime(
  milliseconds: number,
  format: 'd' | 'h' | 'm',
): number {
  switch (format) {
    case 'd':
      return milliseconds / (24 * 60 * 60 * 1000);
    case 'h':
      return milliseconds / (60 * 60 * 1000);
    case 'm':
      return milliseconds / (60 * 1000);
  }
}

// Convert 24hr time to 12hr time and add AM/PM
export function get12HourFormat(time: string): string {
  if (!time) return time;
  const zone_name = moment.tz.guess();
  const timezone = moment.tz(zone_name).zoneAbbr();
  const timeString = moment(time, 'HH:mm:ssZ').format('hh:mm A');
  return `${timeString} ${timezone}`;
}

// Get Time Zone
export function getTimeZone(): string {
  const zone_name = moment.tz.guess();
  return moment.tz(zone_name).zoneAbbr();
}

// Convert Date format
export function formatDate(inputDate: moment.MomentInput): string {
  return moment(inputDate, 'YYYY-MM-DD').format('DD MMMM, YYYY').toUpperCase();
}

export function extractTimeFromDateString(date: string | Date): string {
  return moment(date).format('hh:mm A');
}

export function getDateInStringFormat(date: string | Date) {
  return moment(date).format('DD MMMM, YYYY');
}

export function getDateTimeStringWithTimeZone(date: string | Date) {
  return moment(date).format('DD MMMM, YYYY hh:mm A') + ' ' + getTimeZone();
}

export function getNextDay(): Date {
  const today = moment().toDate();
  return new Date(addDays(today, 1).setHours(0, 0, 0, 0));
}

export function yesterday(): Date {
  const today = moment().toDate();
  return new Date(addDays(today, -1).setHours(0, 0, 0, 0));
}

export function getToday(): Date {
  const today = moment().toDate();
  return new Date(today.setHours(0, 0, 0, 0));
}

export function getStartOfDay(date: Date): Date {
  return new Date(date.setHours(0, 0, 0, 0));
}

export function getEndOfDay(date: Date): Date {
  return new Date(date.setHours(23, 59, 59, 999));
}

export function getNow(): Date {
  return moment().toDate();
}

export function addTimeZone(date: Date): Date {
  const zone_name = moment.tz.guess();
  return moment(date).tz(zone_name).toDate();
}
