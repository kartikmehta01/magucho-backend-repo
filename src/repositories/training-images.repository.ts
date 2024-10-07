import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TrainingImage } from 'src/modules/training/entities/training-image.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingImagesRepository extends BaseAbstractRepository<TrainingImage> {
  repo: Repository<TrainingImage>;
  constructor(
    @InjectRepository(TrainingImage)
    private readonly trainingImagesRepository: Repository<TrainingImage>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingImagesRepository, req);
    this.repo = this.getRepository();
  }
}
