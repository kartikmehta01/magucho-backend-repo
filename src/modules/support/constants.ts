export const SCHEMA_VALIDATIONS = {
  REQUEST: {
    SUBJECT: {
      ENTITY: {
        MAX: 50,
      },

      DTO: {
        MIN: 5,
        MAX: 50,
      },

    },
    QUERY: {
      ENTITY: {
        MAX: 500,
      },
      DTO: {
        MIN: 10,
        MAX: 500,
      },

    },
    STATUS: {
      ENTITY: {
        MAX: 50,
      },
    },
    REMARKS: {
      ENTITY: {
        MAX: 100,
      },
      DTO: {
        MIN: 5,
        MAX: 100,
      },
    },
  },
};
