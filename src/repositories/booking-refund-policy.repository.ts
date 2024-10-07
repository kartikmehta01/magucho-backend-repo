import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { BookingRefundPolicy } from 'src/modules/booking/entities/booking-refund-policy.entity';

@Injectable({ scope: Scope.REQUEST })
export class BookingRefundPolicyRepository extends BaseAbstractRepository<BookingRefundPolicy> {
  repo: Repository<BookingRefundPolicy>;
  constructor(
    @InjectRepository(BookingRefundPolicy)
    private readonly refundPolicyRepository: Repository<BookingRefundPolicy>,
    @Inject(REQUEST) req: Request,
  ) {
    super(refundPolicyRepository, req);
    this.repo = this.getRepository();
  }
}
