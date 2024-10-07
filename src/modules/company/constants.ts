export const SCHEMA_VALIDATIONS = {
  COMPANY: {
    ENTITY: {
      NAME: { MAX: 200 },
      DISPLAY_NAME: { MAX: 200 },
      DESCRIPTION: { MAX: 2500 },
      WEBSITE: { MAX: 200 },
      GST_NUMBER: { MAX: 50 },
      PAN_NUMBER: { MAX: 20 },
      BUSINESS_INDUSTRY: { MAX: 100 },
      EMAIL: { MAX: 150 },
      ORG_TYPE: { MAX: 50 },
      VERIFICATION_ID: { MAX: 50 },
    },
    DTO: {
      NAME: { MIN: 3, MAX: 200 },
      DISPLAY_NAME: { MIN: 3, MAX: 200 },
      DESCRIPTION: { MIN: 10, MAX: 2500 },
      WEBSITE: { MIN: 5, MAX: 200 },
      BUSINESS_INDUSTRY: { MAX: 100 },
      EMAIL: { MIN: 5, MAX: 150 },
      ORG_TYPE: { MAX: 50 },
    },
  },
  COMPANY_CONTACT: {
    ENTITY: {
      NAME: { MAX: 110 },
    },
    DTO: {
      NAME: { MIN: 5, MAX: 110 },
    },
  },
};
