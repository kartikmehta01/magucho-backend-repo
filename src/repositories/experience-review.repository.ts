import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { ExperienceReview } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceReviewRepository extends BaseAbstractRepository<ExperienceReview> {
  repo: Repository<ExperienceReview>;
  constructor(
    @InjectRepository(ExperienceReview)
    private readonly experienceReviewsRepository: Repository<ExperienceReview>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceReviewsRepository, req);
    this.repo = this.getRepository();
  }
}
