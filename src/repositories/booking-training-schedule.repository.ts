import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { BookingTrainingSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class BookingTrainingScheduleRepository extends BaseAbstractRepository<BookingTrainingSchedule> {
  repo: Repository<BookingTrainingSchedule>;
  constructor(
    @InjectRepository(BookingTrainingSchedule)
    private readonly bookingTrainingScheduleRepository: Repository<BookingTrainingSchedule>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingTrainingScheduleRepository, req);
    this.repo = this.getRepository();
  }
}
