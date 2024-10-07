import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDetails } from '../modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class UserDetailsRepository extends BaseAbstractRepository<UserDetails> {
  repo: Repository<UserDetails>;
  constructor(
    @InjectRepository(UserDetails)
    private readonly UserDetailsRepository: Repository<UserDetails>,
    @Inject(REQUEST) req: Request,
  ) {
    super(UserDetailsRepository, req);
    this.repo = this.getRepository();
  }
}
