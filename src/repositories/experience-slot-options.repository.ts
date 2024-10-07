import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceSlotOption } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceSlotOptionRepository extends BaseAbstractRepository<ExperienceSlotOption> {
  repo: Repository<ExperienceSlotOption>;
  constructor(
    @InjectRepository(ExperienceSlotOption)
    private readonly experienceSlotOptionRepository: Repository<ExperienceSlotOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceSlotOptionRepository, req);
    this.repo = this.getRepository();
  }
}
