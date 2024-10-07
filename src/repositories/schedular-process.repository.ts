import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { SchedularProcess } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class SchedularProcessRepository extends BaseAbstractRepository<SchedularProcess> {
  repo: Repository<SchedularProcess>;
  constructor(
    @InjectRepository(SchedularProcess)
    private readonly schedularProcessRepository: Repository<SchedularProcess>,
    @Inject(REQUEST) req: Request,
  ) {
    super(schedularProcessRepository, req);
    this.repo = this.getRepository();
  }
}
