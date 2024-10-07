import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceLocation } from 'src/modules/experience/entities/experience-location.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceLocationsRepository extends BaseAbstractRepository<ExperienceLocation> {
  constructor(
    @InjectRepository(ExperienceLocation)
    private readonly experienceLocationsRepository: Repository<ExperienceLocation>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceLocationsRepository, req);
  }
}
