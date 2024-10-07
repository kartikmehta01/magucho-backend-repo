import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ReportView } from 'src/modules/invoice/entities/report-view.entity';

@Injectable({ scope: Scope.REQUEST })
export class ReportViewRepository extends BaseAbstractRepository<ReportView> {
  repo: Repository<ReportView>;
  constructor(
    @InjectRepository(ReportView)
    private readonly repository: Repository<ReportView>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
