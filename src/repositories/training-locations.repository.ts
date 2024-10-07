import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TrainingLocation } from 'src/modules/training/entities/training-location.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingLocationsRepository extends BaseAbstractRepository<TrainingLocation> {
  repo: Repository<TrainingLocation>;
  constructor(
    @InjectRepository(TrainingLocation)
    private readonly trainingLocationsRepository: Repository<TrainingLocation>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingLocationsRepository, req);
    this.repo = this.getRepository();
  }
}
