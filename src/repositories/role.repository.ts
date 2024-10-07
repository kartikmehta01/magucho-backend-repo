import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from '../modules/entities';
import { Role as RoleType } from 'src/common/types/role';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class RoleRepository extends BaseAbstractRepository<Role> {
  repo: Repository<Role>;
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @Inject(REQUEST) req: Request,
  ) {
    super(roleRepository, req);
    this.repo = this.getRepository();
  }

  async findWithUpsert(name: RoleType) {
    const role_ = await this.findOne({ where: { name } });
    if (!role_) {
      const role_ = new Role();
      role_.name = name;
      return this.save(role_);
    }
    return role_;
  }
}
