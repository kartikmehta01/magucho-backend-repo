import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { TrainingReview } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingReviewRepository extends BaseAbstractRepository<TrainingReview> {
  repo: Repository<TrainingReview>;
  constructor(
    @InjectRepository(TrainingReview)
    private readonly trainingReviewsRepository: Repository<TrainingReview>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingReviewsRepository, req);
    this.repo = this.getRepository();
  }
}
