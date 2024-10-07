import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { ProductWishlist } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductWishlistRepository extends BaseAbstractRepository<ProductWishlist> {
  repo: Repository<ProductWishlist>;
  constructor(
    @InjectRepository(ProductWishlist)
    private readonly productWishlistRepository: Repository<ProductWishlist>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productWishlistRepository, req);
    this.repo = this.getRepository();
  }
}
