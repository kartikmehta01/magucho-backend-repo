import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ReferralHistory } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class ReferralHistoryRepository extends BaseAbstractRepository<ReferralHistory> {
  repo: Repository<ReferralHistory>;
  constructor(
    @InjectRepository(ReferralHistory)
    private readonly referralHistoryRepository: Repository<ReferralHistory>,
    @Inject(REQUEST) req: Request,
  ) {
    super(referralHistoryRepository, req);
    this.repo = this.getRepository();
  }
}
