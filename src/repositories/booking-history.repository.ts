import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { BookingHistory } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class BookingHistoryRepository extends BaseAbstractRepository<BookingHistory> {
  repo: Repository<BookingHistory>;
  constructor(
    @InjectRepository(BookingHistory)
    private readonly bookingHistoryRepository: Repository<BookingHistory>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingHistoryRepository, req);
    this.repo = this.getRepository();
  }
}
