import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductServiceLocation } from '../modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ProductServiceLocationRepository extends BaseAbstractRepository<ProductServiceLocation> {
  repo: Repository<ProductServiceLocation>;
  constructor(
    @InjectRepository(ProductServiceLocation)
    private readonly productServiceLocationRepository: Repository<ProductServiceLocation>,
    @Inject(REQUEST) req: Request,
  ) {
    super(productServiceLocationRepository, req);
    this.repo = this.getRepository();
  }
}
