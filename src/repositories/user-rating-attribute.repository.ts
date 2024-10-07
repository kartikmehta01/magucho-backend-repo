import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRatingAttribute } from 'src/modules/user/entities/user-rating-attribute.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class UserRatingAttributeRepository extends BaseAbstractRepository<UserRatingAttribute> {
  repo: Repository<UserRatingAttribute>;
  constructor(
    @InjectRepository(UserRatingAttribute)
    private readonly userRatingAttributesRepository: Repository<UserRatingAttribute>,
    @Inject(REQUEST) req: Request,
  ) {
    super(userRatingAttributesRepository, req);
    this.repo = this.getRepository();
  }
}
