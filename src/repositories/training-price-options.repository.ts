import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TrainingPriceOption } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingPriceOptionRepository extends BaseAbstractRepository<TrainingPriceOption> {
  repo: Repository<TrainingPriceOption>;
  constructor(
    @InjectRepository(TrainingPriceOption)
    private readonly trainingPriceOptionRepository: Repository<TrainingPriceOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingPriceOptionRepository, req);
    this.repo = this.getRepository();
  }
}
