import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { BusinessIndustry } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class BusinessIndustryRepository extends BaseAbstractRepository<BusinessIndustry> {
  repo: Repository<BusinessIndustry>;
  constructor(
    @InjectRepository(BusinessIndustry)
    private readonly businessIndustryRepository: Repository<BusinessIndustry>,
    @Inject(REQUEST) req: Request,
  ) {
    super(businessIndustryRepository, req);
    this.repo = this.getRepository();
  }
}
