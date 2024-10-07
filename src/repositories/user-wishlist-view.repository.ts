import { Inject, Injectable, Scope } from '@nestjs/common';
import { BaseAbstractRepository } from './base/base.abstract.repository';
import { UserWishlistView } from 'src/modules/entities';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class UserWishlistViewRepository extends BaseAbstractRepository<UserWishlistView> {
  repo: Repository<UserWishlistView>;
  constructor(
    @InjectRepository(UserWishlistView)
    private readonly usersWishlistViewRepository: Repository<UserWishlistView>,
    @Inject(REQUEST) req: Request,
  ) {
    super(usersWishlistViewRepository, req);
    this.repo = this.getRepository();
  }
}
