export const APIPrefix = {
  version: 'api/v1',
};

export const jwtConstants = {
  secret: process.env.JWT_SECRET,
  accessTokenExpiresIn: '1h',
  refreshTokenExpiresIn: '1d',
  refreshTokenExpiresInRememberMe: '7d',
};

export const ALIAS_KEY = (column?: string) => (column ? `al.${column}` : 'al');

export const STRING_VALIDATION_MESSAGE = {
  minMessage: (field: string, min: string): Record<string, string> => {
    return { 'string.min': `${field} must be at least ${min} characters long` };
  },
  maxMessage: (field: string, max: string): Record<string, string> => {
    return { 'string.max': `${field} must be at most ${max} characters long` };
  },
};

export const NUMBER_VALIDATION_MESSAGE = {
  number: (field: string): Record<string, string> => {
    return { 'number.base': `${field} must be a number` };
  },
  positive: (field: string): Record<string, string> => {
    return { 'number.positive': `${field} must be a positive number` };
  },
};

export const DATE_VALIDATION_MESSAGE = {
  format: (field: string): Record<string, string> => {
    return { 'date.format': `${field} must be in YYYY-MM-DD format` };
  },
};

export const VALIDATIONS = {
  PHONE: {
    reg: /^(?!0+$)\d{8,12}$/,
    name: 'Contact Number',
    message: (field: string) => `${field} must be a valid phone number`,
  },
  URL: {
    reg: /^(http:\/\/www\.|https:\/\/www\.|http:\/\/|https:\/\/)?[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5}(:[0-9]{1,5})?(\/.*)?$/,
    name: 'URL',
    message: (field: string) => `${field} must be a valid URL`,
  },
  ALPHABET: {
    reg: /^[a-zA-Z\s]+$/,
    name: 'Alphabet',
    message: (field: string) => `${field} must contain only alphabets`,
  },
  COUNTRY_CODE: {
    reg: /^(\+?\d{1,3}|\d{1,4})$/,
    name: 'Country Code',
    allowedValues: ['+91'],
    message: (field: string) => `${field} must be +91`,
  },
  PASSWORD: {
    reg: /^(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&])[A-Za-z\d$@$!%*?&]{8,50}$/,
    name: 'Password',
    message: (field: string) =>
      `${field} must contain at least 1 uppercase letter, 1 number and 1 special character`,
  },
  AADHAAR: {
    reg: /^[2-9]\d{11}$/,
    name: 'Aadhaar Number',
  },
  PAN: {
    reg: /^[A-Z]{3}[P|C|A|F|H|T]{1}[A-Z]{1}[0-9]{4}[A-Z]{1}$/i,
    name: 'Pan Number',
  },
  GST: {
    reg: /^[0-9]{2}[A-Z]{3}[P|C|A|F|H|T]{1}[A-Z]{1}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[A-Z0-9]{1}$/i,
    name: 'GSTIN',
  },
  CIN: {
    reg: /^[UL]\d{5}[A-Za-z]{2}\d{4}[A-Za-z]{3}\d{6}$/,
    name: 'Corporate Identification Number',
  },
  TIME: {
    reg: /^([01]\d|2[0-3]):?([0-5]\d)?(:[0-5]\d)?([+-](0\d|1[1-2])(:[0-5]\d)?)?$/,
    name: 'Time',
  },
  IFSC_CODE: {
    reg: /^[A-Za-z]{4}0\d{6}$/,
    name: 'IFSC Code',
  },
  BANK_ACCOUNT_NUMBER: {
    reg: /^[0-9]{9,18}$/,
    name: 'Bank Account Number',
  },
  IMAGE: {
    reg: /^(?=.{1,50}$)[\w\s-]+\.((png)|(jpg)|(jpeg)|(heif)|(heic)|(webp)|(svg)|(avif)|(gif))$/i,
    name: 'Image',
    message: (field: string) =>
      `${field} must be either png, jpg, jpeg, heif, heic, webp, svg, avif or gif`,
  },
  DOCUMENT: {
    reg: /^(?=.{1,50}$)[\w\s-]+\.((pdf)|(doc)|(docx)|(txt)|(odt))$/i,
    name: 'Document',
    message: (field: string) =>
      `${field} must be either pdf, doc, docx, txt or odt`,
  },
};

export const SCHEMA_VALIDATIONS = {
  ASSET: {
    NAME: {
      ENTITY: {
        MAX: 250,
      },
      DTO: {
        MIN: 5,
        MAX: 250,
      },
    },
    DESCRIPTION: {
      ENTITY: {
        MAX: 5000,
      },
      DTO: {
        MIN: 10,
        MAX: 5000,
      },
    },
    SHORT_DESCRIPTION: {
      ENTITY: {
        MAX: 500,
      },
      DTO: {
        MIN: 10,
        MAX: 500,
      },
    },
    PRICE: {
      ENTITY: {
        PRECISION: 15, // max digits
        SCALE: 2, // 2 decimal places
      },
      DTO: {
        MAX: 10000000.0,
        PRECISION: 2, // 2 decimal places
      },
    },
    AVG_RATING: {
      ENTITY: {
        PRECISION: 3, // max digits
        SCALE: 2, // 2 decimal places
      },
    },
    QUANTITY: {
      DTO: {
        MAX: 500,
      },
    },
    DISPLAY_PRIORITY: {
      DTO: { DEFAULT: 100 },
    },
    COMMISSION: {
      ENTITY: {
        DEFAULT: 10.0,
        PRECISION: 6, // max digits
        SCALE: 2, // 2 decimal places
      },
      DTO: {
        MAX: 100.0,
        PRECISION: 2, // 2 decimal places
      },
    },
    REFUND_REMARKS: {
      ENTITY: {
        MAX: 250,
      },
      DTO: {
        MIN: 5,
        MAX: 250,
      },
    },
    TAGS: {
      DTO: {
        TAG_MAX: 30,
        MAX_ARRAY: 5,
      },
    },
    ASSET_TYPE: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MAX: 50,
      },
    },
    ASSET_ACTION: {
      ENTITY: {
        MAX: 50,
      },
    },
  },

  ASSET_IMAGE: {
    MIN_COUNT: 5,
    MAX_COUNT: 10,
    BASE_PATH: {
      ENTITY: {
        MAX: 200,
      },
      DTO: {
        MAX: 200,
      },
    },
    FILE_NAME: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MAX: 50,
      },
    },
    ALT: {
      ENTITY: {
        MAX: 100,
      },
      DTO: {
        MAX: 100,
      },
    },
    PUBLIC_URL: {
      ENTITY: {
        MAX: 500,
      },
      DTO: {
        MAX: 500,
      },
    },
    GROUP_TAG: {
      ENTITY: {
        MAX: 30,
      },
      DTO: {
        MAX: 30,
      },
    },
  },

  ASSET_DOC: {
    MAX_COUNT: 10,
    DOC_TITLE: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MIN: 5,
        MAX: 50,
      },
    },
    ORDER: {
      DEFAULT: 1,
    },
  },

  ASSET_RATING_ATTR: {
    NAME: {
      ENTITY: {
        MAX: 50,
      },
    },
    LABEL: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MIN: 5,
        MAX: 50,
      },
    },
    NUMBER: {
      ENTITY: {
        MIN: 1,
      },
      DTO: {
        MIN: 1,
        MAX: 5,
      },
    },
  },

  ASSET_REVIEW: {
    REVIEW: {
      ENTITY: {
        MAX: 250,
      },
      DTO: {
        MIN: 5,
        MAX: 250,
      },
    },
    TYPE: {
      ENTITY: {
        MAX: 50,
      },
    },
  },

  ASSET_RATING: {
    RATING: {
      ENTITY: {
        MIN: 1,
        MAX: 5,
      },
      DTO: {
        MIN: 1,
        MAX: 5,
      },
    },
    COUNT: {
      DEFAULT: 0,
    },
    SUM: {
      DEFAULT: 0,
    },
  },

  ASSET_REFERRAL: {
    MESSAGE: {
      ENTITY: {
        MAX: 250,
      },
      DTO: {
        MIN: 5,
        MAX: 250,
      },
    },
  },

  ASSET_REFUND_POLICY: {
    VALUE: {
      ENTITY: {},
      DTO: {
        MIN: 1,
        MAX: 100,
      },
    },
    DAYS: {
      ENTITY: {},
      DTO: {
        MIN: 0,
        MAX: 15,
      },
    },
    HOURS: {
      ENTITY: {},
      DTO: {
        MIN: 0,
        MAX: 23,
      },
    },
    ORDER: {
      ENTITY: {},
      DTO: {
        MIN: 1,
        MAX: 3,
      },
    },
    MAX_ITEMS: 3,
  },

  ASSET_SCHEDULE: {
    STATUS: {
      ENTITY: {
        MAX: 50,
      },
    },
  },

  ASSET_WAITLIST: {
    MAIL_STATUS: {
      ENTITY: {
        MAX: 50,
      },
    },
  },

  BANK_ACCOUNT: {
    BANK_NAME: {
      DTO: {
        MAX: 100,
        MIN: 5,
      },
      ENTITY: {
        MAX: 200,
      },
    },
    IFSC_CODE: {
      ENTITY: {
        MAX: 20,
      },
    },
    ACCOUNT_NUMBER: {
      ENTITY: {
        MAX: 18,
      },
    },
    ACCOUNT_HOLDER: {
      ENTITY: {
        MAX: 110,
      },
      DTO: {
        MAX: 110,
        MIN: 5,
      },
    },
    ACCOUNT_TYPE: {
      ENTITY: {
        MAX: 20,
      },
    },
    MAX_COUNT: 5,
  },

  BOOKING: {
    ENTITY: {
      COMMENT: {
        MIN: 10,
        MAX: 250,
      },
      STATUS: {
        MAX: 50,
      },
      SOURCE: {
        MAX: 100,
      },
    },
    DTO: {
      COMMENT: {
        MIN: 10,
        MAX: 250,
      },
      CANCELLATION_REMARKS: {
        MIN: 10,
        MAX: 250,
      },
      SOURCE: {
        MIN: 5,
        MAX: 100,
      },
    },
  },

  HERO_SECTION: {
    TITLE: {
      ENTITY: {
        MAX: 100,
      },
      DTO: {
        MAX: 100,
        MIN: 3,
      },
    },
    SHORT_DESCRIPTION: {
      ENTITY: {
        MAX: 500,
      },
      DTO: {
        MIN: 10,
        MAX: 500,
      },
    },
    BUTTON_TEXT: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MIN: 3,
        MAX: 50,
      },
    },
    BUTTON_LINK: {
      ENTITY: {
        MAX: 500,
      },
      DTO: {
        MIN: 10,
        MAX: 500,
      },
    },
    IMAGES: {
      ENTITY: {
        MAX: 2,
      },
      DTO: {
        LENGTH: 2,
        MIN: 1,
        MAX: 2,
      },
    },
  },

  HERO_SECTION_IMAGE: {
    BASE_PATH: {
      ENTITY: {
        MAX: 200,
      },
      DTO: {
        MAX: 200,
      },
    },
    FILE_NAME: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MAX: 50,
      },
    },
    ALT: {
      ENTITY: {
        MAX: 100,
      },
      DTO: {
        MAX: 100,
      },
    },
    PUBLIC_URL: {
      ENTITY: {
        MAX: 500,
      },
      DTO: {
        MAX: 500,
      },
    },
    GROUP_TAG: {
      ENTITY: {
        MAX: 30,
      },
      DTO: {
        MAX: 30,
      },
    },
  },

  DYNAMIC_SECTION: {
    MAX_COUNT: 10,
    MIN_COUNT: 1,
    TITLE: {
      ENTITY: {
        MAX: 100,
      },
      DTO: {
        MAX: 100,
        MIN: 3,
      },
    },
    DESCRIPTION: {
      ENTITY: {
        MAX: 2500,
      },
      DTO: {
        MIN: 10,
        MAX: 2500,
      },
    },
    ORDER: {
      ENTITY: {
        DEFAULT: 1,
      },
    },
  },

  UPLOAD_FILE: {
    DOC_TITLE: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MIN: 5,
        MAX: 50,
      },
    },
    BASE_PATH: {
      ENTITY: {
        MAX: 200,
      },
      DTO: {
        MAX: 200,
      },
    },
    FILE_NAME: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MAX: 50,
      },
    },
    PUBLIC_URL: {
      ENTITY: {
        MAX: 500,
      },
      DTO: {
        MAX: 500,
      },
    },
  },

  LOCATION: {
    ENTITY: {
      NAME: { MAX: 50 },
      ADDRESS: { MAX: 200 },
      LAT: { MIN: -90, MAX: 90 },
      LONG: { MIN: -180, MAX: 180 },
      LANDMARK: { MAX: 50 },
      CITY: { MAX: 50 },
      STATE: { MAX: 50 },
      COUNTRY: { MAX: 50 },
      POSTAL_CODE: { MAX: 20 },
    },
    DTO: {
      NAME: { MIN: 3, MAX: 50 },
      ADDRESS: { MIN: 5, MAX: 200 },
      LAT: { MIN: -90, MAX: 90 },
      LONG: { MIN: -180, MAX: 180 },
      LANDMARK: { MIN: 3, MAX: 50 },
      CITY: { MIN: 3, MAX: 50 },
      STATE: { MIN: 2, MAX: 50 },
      COUNTRY: { MIN: 2, MAX: 50 },
      POSTAL_CODE: { MIN: 3, MAX: 20 },
    },
  },

  PHONE: {
    COUNTRY_CODE: { MAX: 5 },
    NUMBER: { MIN: 8, MAX: 12 },
  },
  PRICE_OPTION: {
    ENTITY: { NAME: { MAX: 50 }, DESCRIPTION: { MAX: 50 } },
    DTO: { NAME: { MIN: 3, MAX: 50 }, DESCRIPTION: { MIN: 3, MAX: 50 } },
  },
  SLOT_OPTION: {
    ENTITY: { NAME: { MAX: 50 } },
    DTO: { NAME: { MIN: 3, MAX: 50 } },
  },

  USER: {
    NAME: {
      ENTITY: {
        MAX: 50,
      },
      DTO: {
        MIN: 2,
        MAX: 50,
      },
    },
    EMAIL: {
      ENTITY: {
        MAX: 150,
      },
    },
    PASSWORD: {
      ENTITY: {
        MAX: 200,
      },
    },
    FULL_NAME: {
      ENTITY: {
        MAX: 110,
      },
      DTO: {
        MIN: 5,
        MAX: 110,
      },
    },
    ROLE: {
      ENTITY: {
        MAX: 50,
      },
    },
    MARITAL_STATUS: {
      ENTITY: {
        MAX: 50,
      },
    },
    VERIFICATION_ID: {
      ENTITY: {
        MAX: 50,
      },
    },
    VERIFICATION_STATUS: {
      ENTITY: {
        MAX: 50,
      },
    },
    PASSWORD_RESET_TOKEN: {
      ENTITY: {
        MAX: 500,
      },
    },
  },

  HISTORY: {
    STATUS: { MAX: 50 },
    REMARKS: { ENTITY: { MAX: 250 }, DTO: { MIN: 10, MAX: 250 } },
  },

  BUSINESS_INDUSTRY: {
    NAME: {
      ENTITY: { MAX: 100 },
      DTO: { MIN: 5, MAX: 100 },
    },
    VALUE: {
      ENTITY: { MAX: 100 },
      DTO: { MIN: 5, MAX: 100 },
    },
  },

  INVOICE_DURATION: { value: 7, timeFormat: 'd' },
  DISPUTE_DURATION: { value: 7, timeFormat: 'd' },
  ORDER_EXPIRY_DURATION: { value: 15, timeFormat: 'm' },
};

export const MESSAGE = {
  EMAIL_NOT_VERIFIED: 'Please verify your email',
  ACCOUNT_DEACTIVATED: 'Your account has been deactivated',
  INVALID_CREDENTIALS: 'You have entered an invalid username or password',
  INVALID_PASSWORD: 'You have entered an invalid password',
  UNAUTHORIZED: 'You are not authorized to access this resource',
  FORBIDDEN: 'You are not authorized to perform this action',
  INVALID_JSON_F: (key: string) => `Request body is not valid for ${key}`,
  USER_SIGNUP: 'Signed up Successfully',
  LOGIN_SUCCESS: 'Login Successfull',
  LOGOUT_SUCCESS: 'Logout Successfully',
  FETCH_SUCCESS: 'Successfully fetched',
  UPDATE_SUCCESS: 'Updated Successfully',
  CREATE_SUCCESS: 'Created Successfully',
  DELETE_SUCCESS: 'Successfully deleted',
  VERIFY_SUCCESS: 'Verified Successfully',
  RESET_SUCCESS: 'Reset Successfully',
  NO_DATA: 'No Data Found',
  WISHLIST_SUCCESS: 'Added to wishlist',
  WISHLIST_REMOVE: 'Deleted from wishlist',
  WAITLIST_SUCCESS: 'Added to Waitlist',
  WAITLIST_REMOVE: 'Removed from Waitlist',
  INVALID_DATA: 'Invalid Data',
  VERIFICATION_FAILED: 'Verificaton Failed',
  INVALID_REFERRAL_REQUEST: 'This Asset Does Not Require Referral Request',
  UPDATE_FAILURE: 'Unable to update',
  INVALID_OTP: 'Invalid OTP',
  OTP_SEND: 'OTP sent Successfully',
  INVALID_TOKEN: 'Token is invalid',
  PUBLISH_WITHOUT_SCHEDULE: 'Please create a schedule to publish',
  PUBLISH_WITH_INCOMPLETE_DATA:
    'You have some missing details before you can submit the listing for review. Please review and resubmit after providing the required information',
  SIGNATURE_REQUIRED: 'Signature is required',
  ISSUE_RAISED: 'Issue Raised Successfully',
};

export const PAGINATION = {
  LIMIT: 20,
  LIMIT_TEN: 10,
  PAGE: 1,
};

export const ASSET_FILTER_CONSTANT = {
  MAX_ARRAY_FILTER: 200,
};

export const DEFAULTS = {
  PRICE_OPTION_NAME: 'Regular',
  SLOT_OPTION_NAME: 'Any Time',
  SLOT_START_TIME: '00:00:00+05:30',
  TRANSACTION_LIMIT: process.env.TRANSACTION_LIMIT || 500000,
};

export const RATES = {
  COMMISSION_TAX_RATE: 0.18,
  PG_FEE_RATE: 0.02,
  PG_FEE_TAX_RATE: 0.18,
  TCS_RATE: 0.005,
  TDS_RATE: 0.001,
};

// TODO: Replace with actual values
export const MAGUCHO = {
  COMPANY_ID: '8e443051-5c00-4230-9747-b65f2f12e243',
  COMPANY_NAME: 'We Can Share It Technology And Services Pvt. Ltd.',
  DISPLAY_NAME: 'We Can Share It',
  GST_NUMBER: '06AAACM0000A1Z5',
  PAN_NUMBER: 'AAACM0000A',
  ADDRESS: 'Magucho, Haryana',
  STATE: 'Haryana',
  COUNTRY: 'India',
  POSTAL_CODE: '122001',
};

// export const MAGUCHO_COMPANY_ID = 'c30aa539-d9dc-425b-a2d3-1551666318c5';

export const RAZORPAY_SIGNATURE_KEY = 'x-razorpay-signature';
