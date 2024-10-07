import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ProductReferral } from 'src/modules/product/entities/product-referral.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductReferralRepository extends BaseAbstractRepository<ProductReferral> {
  repo: Repository<ProductReferral>;
  constructor(
    @InjectRepository(ProductReferral)
    private readonly productReferralRepository: Repository<ProductReferral>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productReferralRepository, req);
    this.repo = this.getRepository();
  }
}
