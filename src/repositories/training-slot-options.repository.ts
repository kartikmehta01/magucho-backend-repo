import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TrainingSlotOption } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingSlotOptionRepository extends BaseAbstractRepository<TrainingSlotOption> {
  repo: Repository<TrainingSlotOption>;
  constructor(
    @InjectRepository(TrainingSlotOption)
    private readonly trainingSlotOptionRepository: Repository<TrainingSlotOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingSlotOptionRepository, req);
    this.repo = this.getRepository();
  }
}
