import { registerAs } from '@nestjs/config';
export default registerAs('aws', () => ({
    region: process.env.AWS_REGION,
    keyId: process.env.AWS_ACCESS_KEY_ID,
    keySecret: process.env.AWS_SECRET_ACCESS_KEY,
    privateBucketName: process.env.AWS_PRIVATE_BUCKET_NAME,
    publicBucketName: process.env.AWS_PUBLIC_BUCKET_NAME,
}));