import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { OrderHistory } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class OrderHistoryRepository extends BaseAbstractRepository<OrderHistory> {
  repo: Repository<OrderHistory>;
  constructor(
    @InjectRepository(OrderHistory)
    private readonly orderHistoryRepository: Repository<OrderHistory>,
    @Inject(REQUEST) req: Request,
  ) {
    super(orderHistoryRepository, req);
    this.repo = this.getRepository();
  }
}
