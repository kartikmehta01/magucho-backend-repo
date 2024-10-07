import { registerAs } from '@nestjs/config';
import { DB_CONFIG } from '../app/application.config';
export default registerAs('db', () => DB_CONFIG);
