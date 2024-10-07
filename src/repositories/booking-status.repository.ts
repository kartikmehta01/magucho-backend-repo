import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { BookingStatus } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class BookingStatusRepository extends BaseAbstractRepository<BookingStatus> {
  repo: Repository<BookingStatus>;
  constructor(
    @InjectRepository(BookingStatus)
    private readonly bookingStatusRepository: Repository<BookingStatus>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingStatusRepository, req);
    this.repo = this.getRepository();
  }
}
