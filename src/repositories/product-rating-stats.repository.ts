import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ProductRatingStats } from 'src/modules/product/entities/product-rating-stats.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductRatingStatsRepository extends BaseAbstractRepository<ProductRatingStats> {
  repo: Repository<ProductRatingStats>;
  constructor(
    @InjectRepository(ProductRatingStats)
    private readonly productRatingStatsRepository: Repository<ProductRatingStats>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productRatingStatsRepository, req);
    this.repo = this.getRepository();
  }
}
