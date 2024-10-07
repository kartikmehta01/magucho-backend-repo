import { registerAs } from '@nestjs/config';
export default registerAs('kyc', () => ({
  signzyAppUrl: process.env.SIGNZY_APP_URL,
  signzyAppAccessToken: process.env.SIGNZY_APP_ACCESS_TOKEN,
  signzyTechUrl: process.env.SIGNZY_TECH_URL,
  signzyTechAccessToken: process.env.SIGNZY_TECH_ACCESS_TOKEN,
  signzyPatronId: process.env.SIGNZY_PATRON_ID,
}));
