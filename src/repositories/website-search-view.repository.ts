import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { WebsiteSearchView } from 'src/modules/home/entities/website-search-view.entity';

@Injectable({ scope: Scope.REQUEST })
export class WebsiteSearchViewRepository extends BaseAbstractRepository<WebsiteSearchView> {
  repo: Repository<WebsiteSearchView>;
  constructor(
    @InjectRepository(WebsiteSearchView)
    private readonly websiteSearchViewRepository: Repository<WebsiteSearchView>,
    @Inject(REQUEST) req: Request,
  ) {
    super(websiteSearchViewRepository, req);
    this.repo = this.getRepository();
  }
}
