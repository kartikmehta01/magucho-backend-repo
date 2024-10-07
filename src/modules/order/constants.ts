export const SCHEMA_VALIDATIONS = {
  ORDER: {
    AMOUNT: {
      ENTITY: { PRECISION: 15, SCALE: 4 },
    },
    PAYMENT_ID: { ENTITY: { MAX: 50 } },
    ORDER_ID: { ENTITY: { MAX: 50 } },
    STATUS: { ENTITY: { MAX: 50 } },
    PAYMENT_METHOD: { ENTITY: { MAX: 50 } },
  },
};
