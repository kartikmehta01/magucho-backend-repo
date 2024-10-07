export enum ReferralRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export const ALLOWED_REFERRAL_REQUEST_STATUS = Object.keys(
  ReferralRequestStatus,
).map((action) => ReferralRequestStatus[action]) as ReferralRequestStatus[];
