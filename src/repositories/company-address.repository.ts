import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CompanyAddress } from 'src/modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class CompanyAddressRepository extends BaseAbstractRepository<CompanyAddress> {
  repo: Repository<CompanyAddress>;
  constructor(
    @InjectRepository(CompanyAddress)
    private readonly companyAddressRepository: Repository<CompanyAddress>,
    @Inject(REQUEST) req: Request,
  ) {
    super(companyAddressRepository, req);
    this.repo = this.getRepository();
  }
}
