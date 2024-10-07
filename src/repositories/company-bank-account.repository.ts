import { Repository } from 'typeorm';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { CompanyBankAccount } from 'src/modules/entities';
@Injectable({ scope: Scope.REQUEST })
export class CompanyBankAccountRepository extends BaseAbstractRepository<CompanyBankAccount> {
  repo: Repository<CompanyBankAccount>;
  constructor(
    @InjectRepository(CompanyBankAccount)
    private readonly companyBankAccountRepository: Repository<CompanyBankAccount>,
    @Inject(REQUEST) req: Request,
  ) {
    super(companyBankAccountRepository, req);
    this.repo = this.getRepository();
  }
}
