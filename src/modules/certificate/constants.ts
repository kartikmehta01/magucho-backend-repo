export const SCHEMA_VALIDATIONS = {
  CERTIFICATE: {
    ENTITY: {
      REMARKS: { MAX: 100 },
    },
    DTO: {
      REMARKS: { MIN: 3, MAX: 100 },
    },
  },
  CERTIFICATE_OPTIONS: {
    ENTITY: {
      NAME: { MAX: 100 },
    },
    DTO: {
      NAME: { MIN: 3, MAX: 100 },
    },
  },
};
