import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { TransactionView } from 'src/modules/payout/entities/transaction-view.entity';

@Injectable({ scope: Scope.REQUEST })
export class TransactionViewRepository extends BaseAbstractRepository<TransactionView> {
  repo: Repository<TransactionView>;
  constructor(
    @InjectRepository(TransactionView)
    private readonly repository: Repository<TransactionView>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
