export enum PayoutStatusType {
  DRAFT = 'DRAFT',
  PROCESSED = 'PROCESSED',
}

export const ALLOWED_PAYOUT_STATUS = Object.keys(PayoutStatusType).map(
  (action) => PayoutStatusType[action],
) as PayoutStatusType[];
