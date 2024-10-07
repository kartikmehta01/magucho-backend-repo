export const SCHEMA_VALIDATIONS = {
  VENDOR_REQUEST: {
    ENTITY: {
      NAME: { MAX: 110 },
      DESCRIPTION: { MAX: 500 },
      WEBSITE: { MAX: 200 },
      GST_NUMBER: { MAX: 50 },
      BUSINESS_INDUSTRY: { MAX: 100 },
      EMAIL: { MAX: 150 },
      ORG_TYPE: { MAX: 50 },
    },
    DTO: {
      NAME: { MAX: 110, MIN: 5 },
      DESCRIPTION: { MIN: 10, MAX: 500 },
      WEBSITE: { MIN: 5, MAX: 200 },
      GST_NUMBER: { MAX: 50 },
      BUSINESS_INDUSTRY: { MAX: 100 },
      EMAIL: { MAX: 150 },
      ORG_TYPE: { MAX: 50 },
    },
  },
  REFERRAL: {
    HISTORY: {
      ACTION: { MAX: 50 },
    },
    STATUS: {
      MAX: 50,
    },
  },
};
