import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ReferralView } from 'src/modules/vendor/entities/referral-view.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ReferralViewRepository extends BaseAbstractRepository<ReferralView> {
  repo: Repository<ReferralView>;
  constructor(
    @InjectRepository(ReferralView)
    private readonly referralViewRepository: Repository<ReferralView>,
    @Inject(REQUEST) req: Request,
  ) {
    super(referralViewRepository, req);
    this.repo = this.getRepository();
  }
}
