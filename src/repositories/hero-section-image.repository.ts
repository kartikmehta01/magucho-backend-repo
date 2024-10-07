import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { HeroSectionImage } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class HeroSectionImageRepository extends BaseAbstractRepository<HeroSectionImage> {
  repo: Repository<HeroSectionImage>;
  constructor(
    @InjectRepository(HeroSectionImage)
    private readonly repository: Repository<HeroSectionImage>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
