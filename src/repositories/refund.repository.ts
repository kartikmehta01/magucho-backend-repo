import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Booking, Order } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Refund } from 'src/modules/refund/entities/refund.entity';

@Injectable({ scope: Scope.REQUEST })
export class RefundRepository extends BaseAbstractRepository<Refund> {
  repo: Repository<Refund>;
  constructor(
    @InjectRepository(Refund)
    private readonly repository: Repository<Refund>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
