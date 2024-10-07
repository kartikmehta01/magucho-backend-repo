import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Experience } from '../modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceRepository extends BaseAbstractRepository<Experience> {
  repo: Repository<Experience>;
  constructor(
    @InjectRepository(Experience)
    private readonly experiencesRepository: Repository<Experience>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experiencesRepository, req);
    this.repo = this.getRepository();
  }
}
