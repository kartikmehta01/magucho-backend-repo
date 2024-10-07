import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { ProductRatingAttribute } from 'src/modules/entities';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductRatingAttributeRepository extends BaseAbstractRepository<ProductRatingAttribute> {
  repo: Repository<ProductRatingAttribute>;
  constructor(
    @InjectRepository(ProductRatingAttribute)
    private readonly productRatingAttributesRepository: Repository<ProductRatingAttribute>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productRatingAttributesRepository, req);
    this.repo = this.getRepository();
  }
}
