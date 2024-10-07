import { DataSource } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { ORM_CONFIG } from './orm.config';

export default new DataSource(ORM_CONFIG as PostgresConnectionOptions)