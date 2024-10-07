import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema } from 'nestjs-joi';

import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS } from 'src/common/constants';

export enum HeroSectionImageType {
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

const schemaValidation = SCHEMA_VALIDATIONS.HERO_SECTION_IMAGE;

export class CreateHeroSectionImageDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string().trim().max(schemaValidation.BASE_PATH.DTO.MAX).required(),
  )
  basePath: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string().trim().max(schemaValidation.FILE_NAME.DTO.MAX).required(),
  )
  fileName: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(schemaValidation.ALT.DTO.MAX)
      .allow('', null)
      .optional(),
  )
  alt: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(schemaValidation.PUBLIC_URL.DTO.MAX)
      .uri()
      .required(),
  )
  publicUrl: string;
}
