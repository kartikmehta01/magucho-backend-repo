import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TrainingRatingStats } from 'src/modules/training/entities/training-rating-stats.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingRatingStatsRepository extends BaseAbstractRepository<TrainingRatingStats> {
  repo: Repository<TrainingRatingStats>;
  constructor(
    @InjectRepository(TrainingRatingStats)
    private readonly trainingRatingStatsRepository: Repository<TrainingRatingStats>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingRatingStatsRepository, req);
    this.repo = this.getRepository();
  }
}
