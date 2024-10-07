import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Invoice } from 'src/modules/invoice/entities/invoice.entity';

@Injectable({ scope: Scope.REQUEST })
export class InvoiceRepository extends BaseAbstractRepository<Invoice> {
  repo: Repository<Invoice>;
  constructor(
    @InjectRepository(Invoice)
    private readonly repository: Repository<Invoice>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
