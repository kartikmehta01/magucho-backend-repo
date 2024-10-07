import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Certificate } from 'src/modules/certificate/entities/certificate.entity';

@Injectable({ scope: Scope.REQUEST })
export class CertificateRepository extends BaseAbstractRepository<Certificate> {
  repo: Repository<Certificate>;
  constructor(
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
    @Inject(REQUEST) req: Request,
  ) {
    super(certificateRepository,req);
    this.repo = this.getRepository();
  }
}
