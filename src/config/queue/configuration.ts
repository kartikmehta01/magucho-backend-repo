import { registerAs } from '@nestjs/config';
export default registerAs('queue', () => ({
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  queueName: process.env.AWS_QUEUE_NAME,
  queueUrl: process.env.AWS_QUEUE_URL,
}));

export const config = {
  AWS_QUEUE_NAME: process.env.AWS_QUEUE_NAME,
  AWS_QUEUE_URL: process.env.AWS_QUEUE_URL,
  AWS_REGION: process.env.AWS_REGION,
  ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
};
