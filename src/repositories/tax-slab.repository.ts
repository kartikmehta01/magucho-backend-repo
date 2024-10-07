import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { TaxSlab } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class TaxSlabRepository extends BaseAbstractRepository<TaxSlab> {
  repo: Repository<TaxSlab>;
  constructor(
    @InjectRepository(TaxSlab)
    private readonly taxSlabRepository: Repository<TaxSlab>,
    @Inject(REQUEST) req: Request,
  ) {
    super(taxSlabRepository, req);
    this.repo = this.getRepository();
  }
}
