import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { BookingTotal } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class BookingTotalRepository extends BaseAbstractRepository<BookingTotal> {
  repo: Repository<BookingTotal>;
  constructor(
    @InjectRepository(BookingTotal)
    private readonly bookingTotalRepository: Repository<BookingTotal>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingTotalRepository, req);
    this.repo = this.getRepository();
  }
}
