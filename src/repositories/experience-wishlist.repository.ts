import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { ExperienceWishlist } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ExperienceWishlistRepository extends BaseAbstractRepository<ExperienceWishlist> {
  repo: Repository<ExperienceWishlist>;
  constructor(
    @InjectRepository(ExperienceWishlist)
    private readonly experienceWishlistRepository: Repository<ExperienceWishlist>,
    @Inject(REQUEST) req: Request,
  ) {
    super(experienceWishlistRepository, req);
    this.repo = this.getRepository();
  }
}
