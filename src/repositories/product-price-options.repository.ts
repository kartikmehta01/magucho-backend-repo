import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductPriceOption } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductPriceOptionRepository extends BaseAbstractRepository<ProductPriceOption> {
  repo: Repository<ProductPriceOption>;
  constructor(
    @InjectRepository(ProductPriceOption)
    private readonly productPriceOptionRepository: Repository<ProductPriceOption>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productPriceOptionRepository, req);
    this.repo = this.getRepository();
  }
}
