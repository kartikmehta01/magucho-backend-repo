import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CREATE, JoiSchema, UPDATE } from 'nestjs-joi';

import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS } from '../constants';
import {
  ALLOWED_ASSET_ACTION_TYPE,
  AssetActionType,
} from '../types/asset-action.type';

const schemaValidation = SCHEMA_VALIDATIONS.ASSET_IMAGE;

export class CreateImageDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string().trim().max(schemaValidation.BASE_PATH.DTO.MAX).required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string().trim().max(schemaValidation.BASE_PATH.DTO.MAX).optional(),
  )
  basePath: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string().trim().max(schemaValidation.FILE_NAME.DTO.MAX).required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string().trim().max(schemaValidation.FILE_NAME.DTO.MAX).optional(),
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
    [CREATE],
    Joi.string()
      .trim()
      .max(schemaValidation.PUBLIC_URL.DTO.MAX)
      .uri()
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .max(schemaValidation.PUBLIC_URL.DTO.MAX)
      .uri()
      .optional(),
  )
  publicUrl: string;

  @ApiProperty({ default: false })
  @AutoMap()
  @JoiSchema([CREATE], Joi.bool().required())
  @JoiSchema([UPDATE], Joi.bool().optional())
  isPrimary: boolean;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(schemaValidation.GROUP_TAG.DTO.MAX)
      .allow(null, '')
      .optional(),
  )
  groupTag: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .uuid()
      .when('actionType', {
        is: Joi.valid(AssetActionType.CREATE),
        then: Joi.forbidden(),
        otherwise: Joi.required(),
      }),
  )
  id?: string;

  @ApiPropertyOptional()
  @JoiSchema([CREATE], Joi.string().valid(AssetActionType.CREATE).optional())
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ALLOWED_ASSET_ACTION_TYPE))
      .required(),
  )
  actionType: AssetActionType;
}
