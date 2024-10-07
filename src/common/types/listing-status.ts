import { Role } from './role';

export enum ListingStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REVIEW_REQUESTED = 'REVIEW_REQUESTED',
  PUBLISHED = 'PUBLISHED',
  UNLISTED = 'UNLISTED',
  EXPIRED = 'EXPIRED',
}

export const ALLOWED_LISTING_STATUS = Object.keys(ListingStatus).map(
  (status) => ListingStatus[status],
) as ListingStatus[];

const roleStatusMapping: Record<Role, ListingStatus[]> = {
  ADMIN: [
    ListingStatus.DRAFT,
    ListingStatus.REVIEW_REQUESTED,
    ListingStatus.APPROVED,
    ListingStatus.UNLISTED,
  ],
  VENDOR: [
    ListingStatus.DRAFT,
    ListingStatus.PENDING,
    ListingStatus.PUBLISHED,
    ListingStatus.UNLISTED,
  ],
  ADMIN_ASSOCIATE: [],
  CUSTOMER: [],
  VENDOR_ASSOCIATE: [],
};

const statusUpdateMapping: Record<ListingStatus, ListingStatus[]> = {
  DRAFT: [ListingStatus.PENDING],
  PENDING: [
    ListingStatus.APPROVED,
    ListingStatus.REVIEW_REQUESTED,
    ListingStatus.DRAFT,
  ],
  APPROVED: [ListingStatus.DRAFT, ListingStatus.PUBLISHED],
  REVIEW_REQUESTED: [ListingStatus.PENDING, ListingStatus.DRAFT],
  PUBLISHED: [ListingStatus.UNLISTED],
  UNLISTED: [ListingStatus.PUBLISHED, ListingStatus.DRAFT],
  EXPIRED: [ListingStatus.PUBLISHED, ListingStatus.DRAFT],
};

export function isStatusAllowedForUpdate(
  currentStatus: ListingStatus,
  updateStatus: ListingStatus,
): boolean {
  const allowedStatuses = statusUpdateMapping[currentStatus];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(updateStatus);
}

export function isStatusAllowedForRole(
  role: Role,
  status: ListingStatus,
): boolean {
  const allowedStatuses = roleStatusMapping[role];

  if (!allowedStatuses) {
    // Handle undefined roles
    return false;
  }

  return allowedStatuses.includes(status);
}
