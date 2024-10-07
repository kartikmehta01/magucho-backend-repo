import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductDoc } from 'src/modules/product/entities/product-doc.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductDocsRepository extends BaseAbstractRepository<ProductDoc> {
  constructor(
    @InjectRepository(ProductDoc)
    private readonly productDocsRepository: Repository<ProductDoc>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productDocsRepository, req);
  }
}
