import { InjectRepository } from '@nestjs/typeorm';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { UserReview } from 'src/modules/user/entities/user-review.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class UserReviewRepository extends BaseAbstractRepository<UserReview> {
  repo: Repository<UserReview>;
  constructor(
    @InjectRepository(UserReview)
    private readonly userReviewsRepository: Repository<UserReview>,
    @Inject(REQUEST) req: Request,
  ) {
    super(userReviewsRepository, req);
    this.repo = this.getRepository();
  }
}
