export const SCHEMA_VALIDATIONS = {
  CATEGORY: {
    ENTITY: {
      NAME: { MAX: 50 },
      DESCRIPTION: { MAX: 2500 },
      SHORT_DESCRIPTION: { MAX: 200 },
      POPULARITY_INDEX: { DEFAULT: 0 },
    },
    DTO: {
      NAME: { MIN: 5, MAX: 50 },
      DESCRIPTION: { MIN: 10, MAX: 2500 },
      SHORT_DESCRIPTION: { MIN: 10, MAX: 200 },
      DISPLAY_PRIORITY: { MIN: 0, MAX: 1000 },
    },
  },
};

export const CATEGORY_ENTITY_CONSTANTS = {
  DEFAULT_DISPLAY_PRIORITY: 20,
};
