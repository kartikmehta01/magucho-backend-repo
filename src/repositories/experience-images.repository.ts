import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceImage } from 'src/modules/experience/entities/experience-image.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceImagesRepository extends BaseAbstractRepository<ExperienceImage> {
  repo: Repository<ExperienceImage>;
  constructor(
    @InjectRepository(ExperienceImage)
    private readonly experienceImagesRepository: Repository<ExperienceImage>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceImagesRepository, req);
    this.repo = this.getRepository();
  }
}
