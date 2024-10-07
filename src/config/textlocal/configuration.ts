import { registerAs } from '@nestjs/config';
export default registerAs('textlocal', () => ({
  baseURL: process.env.TEXTLOCAL_BASE_URL,
  accessToken: process.env.TEXTLOCAL_ACCESS_TOKEN,
}));
