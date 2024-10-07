import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExperiencePriceOption } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperiencePriceOptionRepository extends BaseAbstractRepository<ExperiencePriceOption> {
  repo: Repository<ExperiencePriceOption>;
  constructor(
    @InjectRepository(ExperiencePriceOption)
    private readonly experiencePriceOptionRepository: Repository<ExperiencePriceOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experiencePriceOptionRepository, req);
    this.repo = this.getRepository();
  }
}
