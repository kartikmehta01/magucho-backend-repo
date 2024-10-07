import { Role } from './role';

export enum RefundRequestStatus {
  ISSUE_RAISED = 'ISSUE_RAISED',
  ISSUE_CLOSED_WITH_REFUND = 'ISSUE_CLOSED_WITH_REFUND',
  ISSUE_CLOSED = 'ISSUE_CLOSED',
  ISSUE_CLOSED_AWAITING_REFUND = 'ISSUE_CLOSED_AWAITING_REFUND',
  DISPUTE_RAISED = 'DISPUTE_RAISED',
  DISPUTE_CLOSED = 'DISPUTE_CLOSED',
  DISPUTE_CLOSED_WITH_REFUND = 'DISPUTE_CLOSED_WITH_REFUND',
  DISPUTE_CLOSED_AWAITING_REFUND = 'DISPUTE_CLOSED_AWAITING_REFUND',
}

export const ALLOWED_REFUND_REQUEST_STATUS = Object.keys(
  RefundRequestStatus,
).map((action) => RefundRequestStatus[action]) as RefundRequestStatus[];

const roleStatusMapping: Record<Role, RefundRequestStatus[]> = {
  ADMIN: [
    RefundRequestStatus.DISPUTE_CLOSED,
    RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND,
  ],
  VENDOR: [
    RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND,
    RefundRequestStatus.ISSUE_CLOSED,
  ],
  CUSTOMER: [
    RefundRequestStatus.ISSUE_RAISED,
    RefundRequestStatus.DISPUTE_RAISED,
  ],
  ADMIN_ASSOCIATE: [],
  VENDOR_ASSOCIATE: [],
};

const statusUpdateMapping: Record<RefundRequestStatus, RefundRequestStatus[]> =
  {
    ISSUE_RAISED: [
      RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND,
      RefundRequestStatus.ISSUE_CLOSED,
    ],
    ISSUE_CLOSED_WITH_REFUND: [RefundRequestStatus.DISPUTE_RAISED],
    ISSUE_CLOSED: [RefundRequestStatus.DISPUTE_RAISED],
    DISPUTE_RAISED: [
      RefundRequestStatus.DISPUTE_CLOSED,
      RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND,
    ],
    DISPUTE_CLOSED_AWAITING_REFUND: [],
    ISSUE_CLOSED_AWAITING_REFUND: [],
    DISPUTE_CLOSED: [],
    DISPUTE_CLOSED_WITH_REFUND: [],
  };

export function isRefundRequestStatusAllowedForUpdate(
  currentStatus: RefundRequestStatus,
  updateStatus: RefundRequestStatus,
): boolean {
  const allowedStatuses = statusUpdateMapping[currentStatus];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(updateStatus);
}

export function isRefundRequestStatusAllowedForRole(
  role: Role,
  status: RefundRequestStatus,
): boolean {
  const allowedStatuses = roleStatusMapping[role];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(status);
}
