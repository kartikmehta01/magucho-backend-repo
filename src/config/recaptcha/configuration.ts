import { registerAs } from '@nestjs/config';
export default registerAs('recaptcha', () => ({
  secretKey: process.env.RECAPTCHA_SECRET_KEY,
  verifyUrl: process.env.RECAPTCHA_VERIFY_URL,
  frontEndUrl: process.env.FRONTEND_URL,
  vendorPortalUrl: process.env.VENDOR_PORTAL_URL,
  adminPortalUrl: process.env.ADMIN_PORTAL_URL,
}));
