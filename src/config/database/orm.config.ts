import { join } from 'path';
import { DatabaseType } from 'typeorm';
import { SnakeNamingStrategy } from './snake-naming.strategy';
import { DB_CONFIG } from '../app/application.config';

export const ORM_CONFIG = {
  type: 'postgres' as DatabaseType,
  host: DB_CONFIG.host,
  port: DB_CONFIG.port,
  username: DB_CONFIG.username,
  password: DB_CONFIG.password,
  database: DB_CONFIG.dbName,
  entities: [join(__dirname, '../../', './modules/**/*.entity{.ts,.js}')],
  subscribers: [
    join(__dirname, '../../', './modules/**/*.subscriber{.ts,.js}'),
  ],
  migrations: [join(__dirname, '../../', './database/migrations/*{.ts,.js}')],
  namingStrategy: new SnakeNamingStrategy(),
  debug: true,
  logging: DB_CONFIG.logger,
  extra: {
    connectionTimeoutMillis: 8000,
    query_timeout: 16000,
    statement_timeout: 16000,
  },
  // synchronize: true,
  autoLoadEntities: true,
  migrationsRun: true,
  poolSize: 100,
};
