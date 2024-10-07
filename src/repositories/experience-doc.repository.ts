import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceDoc } from 'src/modules/experience/entities/experience-doc.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceDocsRepository extends BaseAbstractRepository<ExperienceDoc> {
  repo: Repository<ExperienceDoc>;
  constructor(
    @InjectRepository(ExperienceDoc)
    private readonly experienceDocsRepository: Repository<ExperienceDoc>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceDocsRepository, req);
    this.repo = experienceDocsRepository;
  }
}
