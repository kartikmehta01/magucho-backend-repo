/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { createMap, Mapper } from '@automapper/core';
import { Inject, Injectable } from '@nestjs/common';
import { Category, HeroSection, HeroSectionImage } from '../../../entities';
import { CreateHeroSectionDto } from '../../dtos/hero-section/create-hero-section.dto';
import { CreateHeroSectionImageDto } from '../../dtos/hero-section/create-hero-section-image.dto';

@Injectable()
export class HeroSectionMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        CreateHeroSectionDto,
        HeroSection,
        // forMember(
        //   (dest) => dest.heroSectionImages,
        //   mapWith(
        //     HeroSectionImage,
        //     CreateImageDto,
        //     (src) => src.heroSectionImages,
        //   ),
        // ),
      );
      createMap(mapper, CreateHeroSectionImageDto, HeroSectionImage);

      createMap(
        mapper,
        HeroSection,
        CreateHeroSectionDto,
        // forMember(
        //   (dest) => dest.heroSectionImages,
        //   mapWith(
        //     ViewImageDto,
        //     HeroSectionImage,
        //     (src) => src.heroSectionImages,
        //   ),
        // ),
      );
      createMap(mapper, HeroSectionImage, CreateHeroSectionImageDto);
    };
  }
}
