import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RefundRequest } from 'src/modules/refund/entities/refund-request.entity';

@Injectable({ scope: Scope.REQUEST })
export class RefundRequestRepository extends BaseAbstractRepository<RefundRequest> {
  repo: Repository<RefundRequest>;
  constructor(
    @InjectRepository(RefundRequest)
    private readonly repository: Repository<RefundRequest>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
