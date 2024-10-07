import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { ExperienceSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceScheduleRepository extends BaseAbstractRepository<ExperienceSchedule> {
  repo: Repository<ExperienceSchedule>;
  constructor(
    @InjectRepository(ExperienceSchedule)
    private readonly experienceScheduleRepository: Repository<ExperienceSchedule>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceScheduleRepository, req);
    this.repo = this.getRepository();
  }
}
