/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  createMap,
  forMember,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Inject, Injectable } from '@nestjs/common';
import slugify from 'slugify';
import { CreateUpdateCategoryDto } from '../../dtos/category/create-update-category.dto';
import { Category } from '../../../entities';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { CategoryImage } from '../../entities/category/category-image.entity';
import { ViewCategoryDto } from '../../dtos/category/view-category.dto';
import { ViewImageDto } from 'src/common/dtos/view-image.dto';

@Injectable()
export class CategoryMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        CreateUpdateCategoryDto,
        Category,
        forMember(
          (dest) => dest.slug,
          mapFrom((src) =>
            src?.name ? slugify(src.name, { lower: true }) : undefined,
          ),
        ),
        forMember(
          (dest) => dest.categoryImages,
          mapWith(CategoryImage, CreateImageDto, (src) => src.categoryImages),
        ),
      );
      createMap(mapper, CreateImageDto, CategoryImage);

      createMap(
        mapper,
        Category,
        ViewCategoryDto,
        forMember(
          (dest) => dest.images,
          mapWith(ViewImageDto, CategoryImage, (src) => src.categoryImages),
        ),
      );
      createMap(mapper, CategoryImage, ViewImageDto);
    };
  }
}
