import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TrainingReferral } from 'src/modules/training/entities/training-referral.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingReferralRepository extends BaseAbstractRepository<TrainingReferral> {
  repo: Repository<TrainingReferral>;
  constructor(
    @InjectRepository(TrainingReferral)
    private readonly trainingReferralRepository: Repository<TrainingReferral>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingReferralRepository, req);
    this.repo = this.getRepository();
  }
}
