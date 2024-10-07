import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { TrainingSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingScheduleRepository extends BaseAbstractRepository<TrainingSchedule> {
  repo: Repository<TrainingSchedule>;
  constructor(
    @InjectRepository(TrainingSchedule)
    private readonly trainingScheduleRepository: Repository<TrainingSchedule>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingScheduleRepository, req);
    this.repo = this.getRepository();
  }
}
