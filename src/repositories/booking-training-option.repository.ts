import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { BookingTrainingOption } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class BookingTrainingOptionRepository extends BaseAbstractRepository<BookingTrainingOption> {
  repo: Repository<BookingTrainingOption>;
  constructor(
    @InjectRepository(BookingTrainingOption)
    private readonly bookingTrainingOptionRepository: Repository<BookingTrainingOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingTrainingOptionRepository, req);
    this.repo = this.getRepository();
  }
}
