import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CompanyContact } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class CompanyContactRepository extends BaseAbstractRepository<CompanyContact> {
  repo: Repository<CompanyContact>;
  constructor(
    @InjectRepository(CompanyContact)
    private readonly companyContactRepository: Repository<CompanyContact>,
    @Inject(REQUEST) req: Request,
  ) {
    super(companyContactRepository, req);
    this.repo = this.getRepository();
  }
}
