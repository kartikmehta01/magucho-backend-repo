export enum ConciergeRequestStatus {
  CREATED = 'CREATED',
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  CLOSED = 'CLOSED',
}

export const ALLOWED_CONCIERGE_REQUEST_STATUS = Object.keys(
  ConciergeRequestStatus,
).map((action) => ConciergeRequestStatus[action]) as ConciergeRequestStatus[];

const statusUpdateMapping: Record<
  ConciergeRequestStatus,
  ConciergeRequestStatus[]
> = {
  CREATED: [ConciergeRequestStatus.PENDING],
  PENDING: [ConciergeRequestStatus.IN_REVIEW, ConciergeRequestStatus.CLOSED],
  IN_REVIEW: [ConciergeRequestStatus.PENDING, ConciergeRequestStatus.CLOSED],
  CLOSED: [],
};

export function isStatusAllowedForUpdate(
  currentStatus: ConciergeRequestStatus,
  updateStatus: ConciergeRequestStatus,
): boolean {
  const allowedStatuses = statusUpdateMapping[currentStatus];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(updateStatus);
}
