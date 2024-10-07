import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { ProductReview } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductReviewRepository extends BaseAbstractRepository<ProductReview> {
  repo: Repository<ProductReview>;
  constructor(
    @InjectRepository(ProductReview)
    private readonly productReviewsRepository: Repository<ProductReview>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productReviewsRepository, req);
    this.repo = this.getRepository();
  }
}
