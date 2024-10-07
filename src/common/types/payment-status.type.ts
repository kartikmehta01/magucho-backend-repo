export enum PaymentStatusType {
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUND_PROCESSED = 'REFUND_PROCESSED',
  REFUND_FAILED = 'REFUND_FAILED',
}

export const ALLOWED_PAYMENT_STATUS = Object.keys(PaymentStatusType).map(
  (action) => PaymentStatusType[action],
) as PaymentStatusType[];
