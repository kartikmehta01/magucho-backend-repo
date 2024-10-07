import { Inject, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { DataSource } from 'typeorm';
import { Logger } from 'winston';

@Injectable()
export class AppService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}
  async health(): Promise<string> {
    this.logger.info('In this method', { method: 'GET', path: 'health' });
    await this.dataSource.query('SELECT 1');
    return 'Running...';
  }
}
