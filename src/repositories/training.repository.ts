import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Training } from 'src/modules/training/entities/training.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingRepository extends BaseAbstractRepository<Training> {
  repo: Repository<Training>;
  constructor(
    @InjectRepository(Training)
    private readonly trainingsRepository: Repository<Training>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingsRepository, req);
    this.repo = this.getRepository();
  }
}
