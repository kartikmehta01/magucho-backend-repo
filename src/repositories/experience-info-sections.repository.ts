import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceInfoSection } from 'src/modules/experience/entities/experience-info-section.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceInfoSectionsRepository extends BaseAbstractRepository<ExperienceInfoSection> {
  repo: Repository<ExperienceInfoSection>;
  constructor(
    @InjectRepository(ExperienceInfoSection)
    private readonly experienceInfoSectionsRepository: Repository<ExperienceInfoSection>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceInfoSectionsRepository, req);
    this.repo = this.getRepository();
  }
}
