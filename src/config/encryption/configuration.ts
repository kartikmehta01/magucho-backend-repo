import { registerAs } from '@nestjs/config';
export default registerAs('encryption', () => ({
  encryptionKey: process.env.ENCRYPTION_KEY,
  hmacKey: process.env.HMAC_KEY,
}));
