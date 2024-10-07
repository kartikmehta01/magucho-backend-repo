export const SCHEMA_VALIDATIONS = {
  PAYOUT: {
    PAYMENT_ID: { ENTITY: { MAX: 50 }, DTO: { MIN: 1, MAX: 50 } },
    PAYMENT_MODE: { ENTITY: { MAX: 50 }, DTO: { MIN: 1, MAX: 50 } },
    STATUS: { ENTITY: { MAX: 50 } },
    PAYMENT_REMARKS: { ENTITY: { MAX: 250 }, DTO: { MIN: 5, MAX: 250 } },
  },
};
