import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CompanyRatingsView } from 'src/modules/company/entities/company-ratings-view.entity';

@Injectable({ scope: Scope.REQUEST })
export class CompanyRatingsViewRepository extends BaseAbstractRepository<CompanyRatingsView> {
  repo: Repository<CompanyRatingsView>;
  constructor(
    @InjectRepository(CompanyRatingsView)
    private readonly repository: Repository<CompanyRatingsView>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
