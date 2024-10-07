import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from 'src/common/constants';
import * as Joi from 'joi';
import { CreateHeroSectionImageDto } from './create-hero-section-image.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateHeroSectionDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.TITLE.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.TITLE.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.TITLE.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.TITLE.DTO.MAX)
      .optional(),
  )
  title: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.SHORT_DESCRIPTION.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.SHORT_DESCRIPTION.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.SHORT_DESCRIPTION.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.SHORT_DESCRIPTION.DTO.MAX)
      .optional(),
  )
  shortDescription: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.BUTTON_TEXT.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.BUTTON_TEXT.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.BUTTON_TEXT.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.BUTTON_TEXT.DTO.MAX)
      .optional(),
  )
  buttonText: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.BUTTON_LINK.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.BUTTON_LINK.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.HERO_SECTION.BUTTON_LINK.DTO.MIN)
      .max(VALIDATIONS.HERO_SECTION.BUTTON_LINK.DTO.MAX)
      .optional(),
  )
  buttonLink: string;

  @ApiProperty({ default: false })
  @AutoMap()
  @JoiSchema([CREATE], Joi.bool().required())
  @JoiSchema([UPDATE], Joi.bool().optional())
  isActive: boolean;

  @ApiPropertyOptional({ type: CreateHeroSectionImageDto })
  @AutoMap(() => CreateHeroSectionImageDto)
  @JoiSchema([CREATE], CreateHeroSectionImageDto, (schema) => schema.required())
  @JoiSchema([UPDATE], CreateHeroSectionImageDto, (schema) => schema.optional())
  leftImage: CreateHeroSectionImageDto;

  @ApiPropertyOptional({ type: CreateHeroSectionImageDto })
  @AutoMap(() => CreateHeroSectionImageDto)
  @JoiSchema([CREATE], CreateHeroSectionImageDto, (schema) => schema.required())
  @JoiSchema([UPDATE], CreateHeroSectionImageDto, (schema) => schema.optional())
  rightImage: CreateHeroSectionImageDto;

  @AutoMap()
  id?: string;
}
