import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperienceCertificateOption } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceCertificateOptionRepository extends BaseAbstractRepository<ExperienceCertificateOption> {
  repo: Repository<ExperienceCertificateOption>;
  constructor(
    @InjectRepository(ExperienceCertificateOption)
    private readonly experienceCertificateOptionRepository: Repository<ExperienceCertificateOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceCertificateOptionRepository, req);
    this.repo = this.getRepository();
  }
}
