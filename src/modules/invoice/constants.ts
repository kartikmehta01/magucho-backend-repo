export const SCHEMA_VALIDATIONS = {
  INVOICE: {
    ENTITY: {
      INVOICE_NUMBER: { MAX: 50 },
      INVOICE_TYPE: { MAX: 50 },
      ADDRESS: { MAX: 400 },
      NAME: { MAX: 100 },
      AMOUNT: { PRECISION: 15, SCALE: 4 },
      MAIL_STATUS: { MAX: 50 },
    },
    DTO: {
      INVOICE_NUMBER: { MIN: 1, MAX: 50 },
    },
  },
  INVOICE_ITEM: {
    ENTITY: {
      INVOICE_TYPE: { MAX: 50 },
      REMARKS: { MAX: 250 },
    },
    DTO: {
      INVOICE_TYPE: { MIN: 1, MAX: 50 },
    },
  },
  INVOICE_TOTAL: {
    ENTITY: {
      DESCRIPTION: { MAX: 100 },
      TYPE: { MAX: 50 },
      AMOUNT: { PRECISION: 15, SCALE: 4 },
    },
  },
};

export enum InvoiceMailStatus {
  PENDING = 'PENDING',
  QUEUED = 'QUEUED',
  QUEUED_FAILED = 'QUEUED_FAILED',
  SENT = 'SENT',
  FAILED = 'FAILED',
}
