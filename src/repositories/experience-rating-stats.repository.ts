import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ExperienceRatingStats } from 'src/modules/experience/entities/experience-rating-stats.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class ExperienceRatingStatsRepository extends BaseAbstractRepository<ExperienceRatingStats> {
  repo: Repository<ExperienceRatingStats>;
  constructor(
    @InjectRepository(ExperienceRatingStats)
    private readonly experienceRatingStatsRepository: Repository<ExperienceRatingStats>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceRatingStatsRepository, req);
    this.repo = this.getRepository();
  }
}
