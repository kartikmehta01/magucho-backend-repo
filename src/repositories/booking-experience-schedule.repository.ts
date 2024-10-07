import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { BookingExperienceSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class BookingExperienceScheduleRepository extends BaseAbstractRepository<BookingExperienceSchedule> {
  repo: Repository<BookingExperienceSchedule>;
  constructor(
    @InjectRepository(BookingExperienceSchedule)
    private readonly bookingExperienceScheduleRepository: Repository<BookingExperienceSchedule>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingExperienceScheduleRepository, req);
    this.repo = this.getRepository();
  }
}
