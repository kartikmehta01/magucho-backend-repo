import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CompanyVerification } from 'src/modules/company/entities/company-verification.entity';

@Injectable({ scope: Scope.REQUEST })
export class CompanyVerificationRepository extends BaseAbstractRepository<CompanyVerification> {
  repo: Repository<CompanyVerification>;
  constructor(
    @InjectRepository(CompanyVerification)
    private readonly companyVerificationRepository: Repository<CompanyVerification>,
    @Inject(REQUEST) req: Request,
  ) {
    super(companyVerificationRepository, req);
    this.repo = this.getRepository();
  }
}
