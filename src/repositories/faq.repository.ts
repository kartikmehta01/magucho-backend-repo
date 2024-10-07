import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Faq } from 'src/modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class FaqRepository extends BaseAbstractRepository<Faq> {
  constructor(
    @InjectRepository(Faq)
    private readonly faqRepository: Repository<Faq>,
    @Inject(REQUEST) req: Request,
  ) {
    super(faqRepository, req);
  }
}
