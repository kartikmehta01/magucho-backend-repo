import { promisify } from 'util';
import {
  BinaryLike,
  KeyObject,
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
} from 'crypto';
import { EncryptedDataType } from '../types/common.type';

const randomBytesAsync = promisify(randomBytes);

async function generateRandomIV() {
  return await randomBytesAsync(16);
}

function calculateHMAC(data: BinaryLike, key: Buffer | BinaryLike | KeyObject) {
  const hmac = createHmac('sha256', key);
  hmac.update(data);
  return hmac.digest('hex');
}

// TODO: remove this export after getting keys from .env
//       can be helpful to generate in future
export const genSecrHashUsingSecKey = (key: BinaryLike) => {
  return createHash('sha256').update(key).digest('hex').substring(0, 64);
};

export async function encrypt(
  data: string,
  encryptionKey,
  hmacKey,
): Promise<EncryptedDataType> {
  const iv = await generateRandomIV();
  const cipher = createCipheriv(
    'aes-256-gcm',
    Buffer.from(encryptionKey, 'hex'),
    iv,
  );

  let encrypted = cipher.update(data, 'utf-8', 'hex');
  encrypted += cipher.final('hex');

  const authTag = cipher.getAuthTag();
  const hmac = calculateHMAC(
    encrypted + iv.toString('hex') + authTag.toString('hex'),
    Buffer.from(hmacKey, 'hex'),
  );

  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex'),
    hmac,
  };
}

export async function decrypt(
  encryptedData: EncryptedDataType,
  encryptionKey,
  hmacKey,
): Promise<string> {
  const { encrypted, iv, authTag, hmac } = encryptedData;

  // Verify HMAC
  const calculatedHMAC = calculateHMAC(
    encrypted + iv + authTag,
    Buffer.from(hmacKey, 'hex'),
  );
  if (calculatedHMAC !== hmac) {
    throw new Error('Authentication failed. Data may have been tampered with.');
  }

  // Continue with decryption
  const decipher = createDecipheriv(
    'aes-256-gcm',
    Buffer.from(encryptionKey, 'hex'),
    Buffer.from(iv, 'hex'),
  );
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));

  let decrypted = decipher.update(encrypted, 'hex', 'utf-8');
  decrypted += decipher.final('utf-8');
  return decrypted;
}
