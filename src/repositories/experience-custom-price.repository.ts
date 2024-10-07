import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { ExperienceCustomPrice, ExperienceSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceCustomPriceRepository extends BaseAbstractRepository<ExperienceCustomPrice> {
  repo: Repository<ExperienceCustomPrice>;
  constructor(
    @InjectRepository(ExperienceCustomPrice)
    private readonly experienceCustomPriceRepository: Repository<ExperienceCustomPrice>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceCustomPriceRepository, req);
    this.repo = this.getRepository();
  }
}
