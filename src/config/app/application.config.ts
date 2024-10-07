export const DB_CONFIG = {
  port: 5432,
  host: process.env.DATABASE_HOST,
  username: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  dbName: process.env.DATABASE_NAME,
  logger: !!+process.env.DATABASE_LOGGER,
};

export const SMTP_CONFIG = {
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  username: process.env.SMTP_USER,
  password: process.env.SMTP_PASSWORD,
};

export const MAIL_CONFIG = {
  fromEmail: process.env.FROM_EMAIL,
  testToEmail: process.env.TEST_TO_EMAIL,
  adminEmail: process.env.ADMIN_EMAIL,
  supportEmail: process.env.SUPPORT_EMAIL,
  sendGridAPIKey: process.env.SENDGRID_API_KEY,
};

export const FRONTEND_URL = process.env.FRONTEND_URL;
export const VENDOR_PORTAL_URL = process.env.VENDOR_PORTAL_URL;
export const ADMIN_PORTAL_URL = process.env.ADMIN_PORTAL_URL;
export const LOGO_WHITE_URL = process.env.LOGO_WHITE_URL;
export const LOGO_BLACK_URL = process.env.LOGO_BLACK_URL;
