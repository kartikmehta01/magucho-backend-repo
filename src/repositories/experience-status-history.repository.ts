import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ExperienceStatusHistory } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceStatusHistoryRepository extends BaseAbstractRepository<ExperienceStatusHistory> {
  repo: Repository<ExperienceStatusHistory>;
  constructor(
    @InjectRepository(ExperienceStatusHistory)
    private readonly experienceStatusHistoryRepository: Repository<ExperienceStatusHistory>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceStatusHistoryRepository, req);
    this.repo = this.getRepository();
  }
}
