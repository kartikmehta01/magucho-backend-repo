import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Booking } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class BookingRepository extends BaseAbstractRepository<Booking> {
  repo: Repository<Booking>;
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bookingRepository, req);
    this.repo = this.getRepository();
  }
}
