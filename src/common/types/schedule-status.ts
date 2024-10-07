export enum ScheduleStatus {
  AVAILABLE = 'AVAILABLE',
  NOT_AVAILABLE = 'NOT_AVAILABLE',
  SOLD_OUT = 'SOLD_OUT',
}

export const ALLOWED_SCHEDULE_STATUS = Object.keys(ScheduleStatus).map(
  (status) => ScheduleStatus[status],
) as ScheduleStatus[];
