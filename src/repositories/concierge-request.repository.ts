import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConciergeRequest } from 'src/modules/support/entities/concierge-request.entity';

@Injectable({ scope: Scope.REQUEST })
export class ConciergeRequestRepository extends BaseAbstractRepository<ConciergeRequest> {
  repo: Repository<ConciergeRequest>;
  constructor(
    @InjectRepository(ConciergeRequest)
    private readonly repository: Repository<ConciergeRequest>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
