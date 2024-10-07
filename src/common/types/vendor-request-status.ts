import { Role } from './role';

export enum VendorRequestStatus {
  NEW = 'NEW',
  IN_PROCESS = 'IN_PROCESS',
  INVITE_READY = 'INVITE_READY',
  INVITED = 'INVITED',
  INVITE_ACCEPTED = 'INVITE_ACCEPTED',
  SUBMITTED = 'SUBMITTED',
  REJECTED = 'REJECTED',
  CHANGE_REQUESTED = 'CHANGE_REQUESTED',
  APPROVED = 'APPROVED',
}

const roleStatusMapping: Record<Role, VendorRequestStatus[]> = {
  ADMIN: [
    VendorRequestStatus.INVITED,
    VendorRequestStatus.APPROVED,
    VendorRequestStatus.REJECTED,
  ],
  VENDOR: [VendorRequestStatus.INVITE_ACCEPTED, VendorRequestStatus.SUBMITTED],
  ADMIN_ASSOCIATE: [],
  CUSTOMER: [],
  VENDOR_ASSOCIATE: [],
};

const statusUpdateMapping: Record<VendorRequestStatus, VendorRequestStatus[]> =
  {
    NEW: [VendorRequestStatus.REJECTED],
    IN_PROCESS: [VendorRequestStatus.REJECTED],
    INVITE_READY: [VendorRequestStatus.INVITED, VendorRequestStatus.REJECTED],
    INVITED: [
      VendorRequestStatus.INVITED,
      VendorRequestStatus.INVITE_ACCEPTED,
      VendorRequestStatus.REJECTED,
    ],
    INVITE_ACCEPTED: [
      VendorRequestStatus.SUBMITTED,
      VendorRequestStatus.REJECTED,
    ],
    SUBMITTED: [
      VendorRequestStatus.APPROVED,
      VendorRequestStatus.REJECTED,
      VendorRequestStatus.CHANGE_REQUESTED,
    ],
    CHANGE_REQUESTED: [VendorRequestStatus.SUBMITTED],
    APPROVED: [],
    REJECTED: [VendorRequestStatus.CHANGE_REQUESTED],
  };

export function isRequestStatusAllowedForUpdate(
  currentStatus: VendorRequestStatus,
  updateStatus: VendorRequestStatus,
): boolean {
  const allowedStatuses = statusUpdateMapping[currentStatus];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(updateStatus);
}

export function isRequestStatusAllowedForRole(
  role: Role,
  status: VendorRequestStatus,
): boolean {
  const allowedStatuses = roleStatusMapping[role];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(status);
}
