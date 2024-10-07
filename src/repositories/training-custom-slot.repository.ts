import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { TrainingCustomSlot, TrainingSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingCustomSlotRepository extends BaseAbstractRepository<TrainingCustomSlot> {
  repo: Repository<TrainingCustomSlot>;
  constructor(
    @InjectRepository(TrainingCustomSlot)
    private readonly trainingCustomSlotRepository: Repository<TrainingCustomSlot>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingCustomSlotRepository, req);
    this.repo = this.getRepository();
  }
}
