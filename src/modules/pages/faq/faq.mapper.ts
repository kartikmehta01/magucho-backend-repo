/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { createMap, forMember, mapFrom, Mapper } from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { Faq } from './entities/faq.entity';
import { ViewFaqDto } from './dto/view-faq.dto';
import { FaqCategory } from './entities/faq-category.entity';
import { ViewFaqCategoryDto } from './dto/view-faq-category.dto';

@Injectable()
export class FaqMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        Faq,
        ViewFaqDto,
        forMember(
          (dest) => dest.category,
          mapFrom((src) => src.category?.name),
        ),
      );

      createMap(mapper, FaqCategory, ViewFaqCategoryDto);
    };
  }
}
