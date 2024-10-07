import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SchedularProcess } from '../entities';
import { SchedularService } from './schedular.service';
import { SchedularProcessRepository } from 'src/repositories/schedular-process.repository';

@Module({
  imports: [TypeOrmModule.forFeature([SchedularProcess])],
  controllers: [],
  providers: [
    {
      provide: 'SchedularServiceInterface',
      useClass: SchedularService,
    },
    SchedularProcessRepository,
  ],
  exports: [
    {
      provide: 'SchedularServiceInterface',
      useClass: SchedularService,
    },
  ],
})
export class SchedularModule {}
