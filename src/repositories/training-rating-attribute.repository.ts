import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { TrainingRatingAttribute } from 'src/modules/entities';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingRatingAttributeRepository extends BaseAbstractRepository<TrainingRatingAttribute> {
  repo: Repository<TrainingRatingAttribute>;
  constructor(
    @InjectRepository(TrainingRatingAttribute)
    private readonly trainingRatingAttributesRepository: Repository<TrainingRatingAttribute>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingRatingAttributesRepository, req);
    this.repo = this.getRepository();
  }
}
