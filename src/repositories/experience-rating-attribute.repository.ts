import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { ExperienceRatingAttribute } from 'src/modules/entities';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceRatingAttributeRepository extends BaseAbstractRepository<ExperienceRatingAttribute> {
  repo: Repository<ExperienceRatingAttribute>;
  constructor(
    @InjectRepository(ExperienceRatingAttribute)
    private readonly experienceRatingAttributesRepository: Repository<ExperienceRatingAttribute>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceRatingAttributesRepository, req);
    this.repo = this.getRepository();
  }
}
