import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ExperienceReferral } from 'src/modules/experience/entities/experience-referral.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class ExperienceReferralRepository extends BaseAbstractRepository<ExperienceReferral> {
  repo: Repository<ExperienceReferral>;
  constructor(
    @InjectRepository(ExperienceReferral)
    private readonly experienceReferralRepository: Repository<ExperienceReferral>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceReferralRepository, req);
    this.repo = this.getRepository();
  }
}
