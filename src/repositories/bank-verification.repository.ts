import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { BankVerification } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class BankVerificationRepository extends BaseAbstractRepository<BankVerification> {
  repo: Repository<BankVerification>;
  constructor(
    @InjectRepository(BankVerification)
    private readonly bankVerificationRepository: Repository<BankVerification>,
    @Inject(REQUEST) req: Request,
  ) {
    super(bankVerificationRepository, req);
    this.repo = this.getRepository();
  }
}
