import { Module } from '@nestjs/common';
import { TypeOrmModule, TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';
import { DbConfigModule } from '../../config/database/config.module';
import { DbConfigService } from '../../config/database/config.service';
import { ORM_CONFIG } from 'src/config/database/orm.config';
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [DbConfigModule],
      useFactory: async () => ORM_CONFIG,
      inject: [DbConfigService],
    } as TypeOrmModuleAsyncOptions),
  ],
})
export class DatabaseProviderModule {}
