import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RefundRequestHistory } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class RefundRequestHistoryRepository extends BaseAbstractRepository<RefundRequestHistory> {
  repo: Repository<RefundRequestHistory>;
  constructor(
    @InjectRepository(RefundRequestHistory)
    private readonly repository: Repository<RefundRequestHistory>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
