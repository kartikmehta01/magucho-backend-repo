import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Booking, Order } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class OrderRepository extends BaseAbstractRepository<Order> {
  repo: Repository<Order>;
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @Inject(REQUEST) req: Request,
  ) {
    super(orderRepository, req);
    this.repo = this.getRepository();
  }
}
