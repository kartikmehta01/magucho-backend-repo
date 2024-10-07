import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { TrainingWaitlist } from 'src/modules/waitlist/entities/training-waitlist.entity';

@Injectable({ scope: Scope.REQUEST })
export class TrainingWaitlistRepository extends BaseAbstractRepository<TrainingWaitlist> {
  repo: Repository<TrainingWaitlist>;
  constructor(
    @InjectRepository(TrainingWaitlist)
    private readonly repository: Repository<TrainingWaitlist>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
