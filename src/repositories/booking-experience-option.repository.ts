import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { BookingExperienceOption } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class BookingExperienceOptionRepository extends BaseAbstractRepository<BookingExperienceOption> {
  repo: Repository<BookingExperienceOption>;
  constructor(
    @InjectRepository(BookingExperienceOption)
    private readonly bookingExperienceOptionRepository: Repository<BookingExperienceOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingExperienceOptionRepository, req);
    this.repo = this.getRepository();
  }
}
