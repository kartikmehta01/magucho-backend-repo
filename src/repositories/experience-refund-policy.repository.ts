import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ExperienceRefundPolicy } from 'src/modules/experience/entities/experience-refund-policy.entity';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceRefundPolicyRepository extends BaseAbstractRepository<ExperienceRefundPolicy> {
  repo: Repository<ExperienceRefundPolicy>;
  constructor(
    @InjectRepository(ExperienceRefundPolicy)
    private readonly refundPolicyRepository: Repository<ExperienceRefundPolicy>,
    @Inject(REQUEST) req: Request,
  ) {
    super(refundPolicyRepository, req);
    this.repo = this.getRepository();
  }
}
