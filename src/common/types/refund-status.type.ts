export enum RefundStatusType {
  PENDING = 'PENDING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
}

export const ALLOWED_REFUND_STATUS = Object.keys(RefundStatusType).map(
  (action) => RefundStatusType[action],
) as RefundStatusType[];
