import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { TrainingRefundPolicy } from 'src/modules/training/entities/training-refund-policy.entity';

@Injectable({ scope: Scope.REQUEST })
export class TrainingRefundPolicyRepository extends BaseAbstractRepository<TrainingRefundPolicy> {
  repo: Repository<TrainingRefundPolicy>;
  constructor(
    @InjectRepository(TrainingRefundPolicy)
    private readonly refundPolicyRepository: Repository<TrainingRefundPolicy>,
    @Inject(REQUEST) req: Request,
  ) {
    super(refundPolicyRepository, req);
    this.repo = this.getRepository();
  }
}
