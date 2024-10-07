import { BaseAbstractRepository } from './base/base.abstract.repository';
import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CategoryImage } from '../modules/admin/entities/category/category-image.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class CategoryImagesRepository extends BaseAbstractRepository<CategoryImage> {
  constructor(
    @InjectRepository(CategoryImage)
    private readonly categoryImagesRepository: Repository<CategoryImage>,
    @Inject(REQUEST) req: Request,
  ) {
    super(categoryImagesRepository, req);
  }
}
