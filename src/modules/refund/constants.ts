import { RefundRequestStatus } from '../../common/types/refund-request-status';

export const SCHEMA_VALIDATIONS = {
  REFUND_HISTORY: {
    REMARKS: {
      ENTITY: { MAX: 50 },
    },
    STATUS: { ENTITY: { MAX: 50 } },
  },
  REFUND_REQUEST: {
    MESSAGE: {
      ENTITY: { MAX: 250 },
      DTO: { MIN: 10, MAX: 250 },
    },
    PERCENTAGE_APPROVED: {
      DTO: { MIN: 1, MAX: 100 },
    },
    STATUS: { ENTITY: { MAX: 50 } },
  },
  REFUND: {
    AMOUNT: {
      ENTITY: { PRECISION: 15, SCALE: 2 },
    },
    PG_REFUND_ID: { ENTITY: { MAX: 50 } },
    PG_PAYMENT_ID: { ENTITY: { MAX: 50 } },
    STATUS: { ENTITY: { MAX: 50 } },
  },
  REFUND_TOTAL: {
    ENTITY: {
      DESCRIPTION: { MAX: 100 },
      TYPE: { MAX: 50 },
      AMOUNT: { PRECISION: 15, SCALE: 4 },
    },
  },
};

export const MESSAGE_MAP = {
  REFUND_REQUEST_STATUS: {
    [RefundRequestStatus.ISSUE_CLOSED]: 'Issue Successfully Closed',
    [RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND]:
      'Issue Successfully Closed with Refund',
    [RefundRequestStatus.DISPUTE_RAISED]: 'Dispute Successfully Raised',
    [RefundRequestStatus.DISPUTE_CLOSED]: 'Dispute Successfully Closed',
    [RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND]:
      'Dispute Successfully Closed with Refund',
  },
};

export const MESSAGES = {
  REFUND_FAILED: 'Refund Failed! Contact Admin to get more details',
};
