import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TrainingDoc } from 'src/modules/training/entities/training-doc.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingDocsRepository extends BaseAbstractRepository<TrainingDoc> {
  repo: Repository<TrainingDoc>;
  constructor(
    @InjectRepository(TrainingDoc)
    private readonly trainingDocsRepository: Repository<TrainingDoc>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingDocsRepository, req);
    this.repo = trainingDocsRepository;
  }
}
