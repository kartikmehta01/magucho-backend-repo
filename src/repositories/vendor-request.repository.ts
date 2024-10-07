import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { VendorRequest } from 'src/modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class VendorRequestRepository extends BaseAbstractRepository<VendorRequest> {
  repo: Repository<VendorRequest>;
  constructor(
    @InjectRepository(VendorRequest)
    private readonly vendorRequestRepository: Repository<VendorRequest>,
    @Inject(REQUEST) req: Request,
  ) {
    super(vendorRequestRepository, req);
    this.repo = this.getRepository();
  }
}
