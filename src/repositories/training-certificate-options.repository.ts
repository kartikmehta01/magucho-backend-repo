import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TrainingCertificateOption } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingCertificateOptionRepository extends BaseAbstractRepository<TrainingCertificateOption> {
  repo: Repository<TrainingCertificateOption>;
  constructor(
    @InjectRepository(TrainingCertificateOption)
    private readonly trainingCertificateOptionRepository: Repository<TrainingCertificateOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingCertificateOptionRepository, req);
    this.repo = this.getRepository();
  }
}
