import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { PhoneVerification } from 'src/modules/kyc/entities/phone-verification.entity';

@Injectable({ scope: Scope.REQUEST })
export class PhoneVerificationRepository extends BaseAbstractRepository<PhoneVerification> {
  constructor(
    @InjectRepository(PhoneVerification)
    private readonly repository: Repository<PhoneVerification>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
  }
}
