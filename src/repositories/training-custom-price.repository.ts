import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { TrainingCustomPrice, TrainingSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingCustomPriceRepository extends BaseAbstractRepository<TrainingCustomPrice> {
  repo: Repository<TrainingCustomPrice>;
  constructor(
    @InjectRepository(TrainingCustomPrice)
    private readonly trainingCustomPriceRepository: Repository<TrainingCustomPrice>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingCustomPriceRepository, req);
    this.repo = this.getRepository();
  }
}
