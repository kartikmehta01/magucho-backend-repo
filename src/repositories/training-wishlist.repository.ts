import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { TrainingWishlist } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class TrainingWishlistRepository extends BaseAbstractRepository<TrainingWishlist> {
  repo: Repository<TrainingWishlist>;
  constructor(
    @InjectRepository(TrainingWishlist)
    private readonly trainingWishlistRepository: Repository<TrainingWishlist>,
    @Inject(REQUEST) req: Request,
  ) {
    super(trainingWishlistRepository, req);
    this.repo = this.getRepository();
  }
}
