import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ProductRefundPolicy } from 'src/modules/product/entities/product-refund-policy.entity';

@Injectable({ scope: Scope.REQUEST })
export class ProductRefundPolicyRepository extends BaseAbstractRepository<ProductRefundPolicy> {
  repo: Repository<ProductRefundPolicy>;
  constructor(
    @InjectRepository(ProductRefundPolicy)
    private readonly refundPolicyRepository: Repository<ProductRefundPolicy>,
    @Inject(REQUEST) req: Request,
  ) {
    super(refundPolicyRepository, req);
    this.repo = this.getRepository();
  }
}
