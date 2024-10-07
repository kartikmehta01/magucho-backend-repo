import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRoleCompany } from '../modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class UserRoleCompanyRepository extends BaseAbstractRepository<UserRoleCompany> {
  repo: Repository<UserRoleCompany>;
  constructor(
    @InjectRepository(UserRoleCompany)
    private readonly userRoleCompanyRepository: Repository<UserRoleCompany>,
    @Inject(REQUEST) req: Request,
  ) {
    super(userRoleCompanyRepository, req);
    this.repo = this.getRepository();
  }
}
