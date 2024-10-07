import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { TrainingStatusHistory } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class TrainingStatusHistoryRepository extends BaseAbstractRepository<TrainingStatusHistory> {
  repo: Repository<TrainingStatusHistory>;
  constructor(
    @InjectRepository(TrainingStatusHistory)
    private readonly trainingStatusHistoryRepository: Repository<TrainingStatusHistory>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingStatusHistoryRepository, req);
    this.repo = this.getRepository();
  }
}
