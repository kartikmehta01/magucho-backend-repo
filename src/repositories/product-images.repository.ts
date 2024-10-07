import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductImage } from 'src/modules/product/entities/product-image.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductImagesRepository extends BaseAbstractRepository<ProductImage> {
  repo: Repository<ProductImage>;
  constructor(
    @InjectRepository(ProductImage)
    private readonly productImagesRepository: Repository<ProductImage>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productImagesRepository, req);
    this.repo = this.getRepository();
  }
}
