import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ServiceLocation } from 'src/modules/entities';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ServiceLocationRepository extends BaseAbstractRepository<ServiceLocation> {
  constructor(
    @InjectRepository(ServiceLocation)
    private readonly serviceLocationRepository: Repository<ServiceLocation>,
    @Inject(REQUEST) req: Request,
  ) {
    super(serviceLocationRepository, req);
  }
}
