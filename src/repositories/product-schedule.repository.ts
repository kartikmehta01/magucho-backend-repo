import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { ProductSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductScheduleRepository extends BaseAbstractRepository<ProductSchedule> {
  repo: Repository<ProductSchedule>;
  constructor(
    @InjectRepository(ProductSchedule)
    private readonly productScheduleRepository: Repository<ProductSchedule>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productScheduleRepository, req);
    this.repo = this.getRepository();
  }
}
