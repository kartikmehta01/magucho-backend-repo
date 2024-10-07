import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TrainingInfoSection } from 'src/modules/training/entities/training-info-section.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingInfoSectionsRepository extends BaseAbstractRepository<TrainingInfoSection> {
  repo: Repository<TrainingInfoSection>;
  constructor(
    @InjectRepository(TrainingInfoSection)
    private readonly trainingInfoSectionsRepository: Repository<TrainingInfoSection>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingInfoSectionsRepository, req);
    this.repo = this.getRepository();
  }
}
