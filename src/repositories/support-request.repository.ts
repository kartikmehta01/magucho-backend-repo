import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SupportRequest } from 'src/modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class SupportRequestRepository extends BaseAbstractRepository<SupportRequest> {
  repo: Repository<SupportRequest>;
  constructor(
    @InjectRepository(SupportRequest)
    private readonly supportRequestRepository: Repository<SupportRequest>,
    @Inject(REQUEST) req: Request,
  ) {
    super(supportRequestRepository, req);
    this.repo = this.getRepository();
  }
}
