import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { HeroSection } from 'src/modules/entities';

@Injectable({ scope: Scope.REQUEST })
export class HeroSectionRepository extends BaseAbstractRepository<HeroSection> {
  repo: Repository<HeroSection>;
  constructor(
    @InjectRepository(HeroSection)
    private readonly repository: Repository<HeroSection>,
    @Inject(REQUEST) req: Request,
  ) {
    super(repository, req);
    this.repo = this.getRepository();
  }
}
