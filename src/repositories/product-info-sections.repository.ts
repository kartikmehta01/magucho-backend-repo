import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductInfoSection } from 'src/modules/product/entities/product-info-section.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductInfoSectionsRepository extends BaseAbstractRepository<ProductInfoSection> {
  repo: Repository<ProductInfoSection>;
  constructor(
    @InjectRepository(ProductInfoSection)
    private readonly productInfoSectionsRepository: Repository<ProductInfoSection>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productInfoSectionsRepository, req);
    this.repo = this.getRepository();
  }
}
