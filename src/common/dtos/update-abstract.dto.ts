import { AutoMap } from '@automapper/classes';
import { ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, UPDATE } from 'nestjs-joi';
import {
  AssetActionType,
  ALLOWED_ASSET_ACTION_TYPE,
} from '../types/asset-action.type';

export abstract class UpdateAbstractDto {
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
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ALLOWED_ASSET_ACTION_TYPE))
      .required(),
  )
  actionType: AssetActionType;
}
