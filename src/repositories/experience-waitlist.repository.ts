import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ExperienceWaitlist } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceWaitlistRepository extends BaseAbstractRepository<ExperienceWaitlist> {
  repo: Repository<ExperienceWaitlist>;
  constructor(
    @InjectRepository(ExperienceWaitlist)
    private readonly repository: Repository<ExperienceWaitlist>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
