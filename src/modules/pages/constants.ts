export const SCHEMA_VALIDATIONS = {
  CATEGORY: {
    ENTITY: {
      NAME: { MAX: 50 },
    },
    DTO: {
      NAME: { MIN: 5, MAX: 50 },
    },
  },
  FAQ: {
    ENTITY: {
      TITLE: { MAX: 200 },
      DESCRIPTION: { MAX: 500 },
    },
    DTO: {
      TITLE: { MIN: 5, MAX: 200 },
      DESCRIPTION: { MIN: 10, MAX: 500 },
    },
  },
};
