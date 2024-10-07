import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { ExperienceCustomSlot, ExperienceSchedule } from 'src/modules/entities';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceCustomSlotRepository extends BaseAbstractRepository<ExperienceCustomSlot> {
  repo: Repository<ExperienceCustomSlot>;
  constructor(
    @InjectRepository(ExperienceCustomSlot)
    private readonly experienceCustomSlotRepository: Repository<ExperienceCustomSlot>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceCustomSlotRepository, req);
    this.repo = this.getRepository();
  }
}
