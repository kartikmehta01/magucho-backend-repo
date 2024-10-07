import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CREATE, JoiSchema, UPDATE } from 'nestjs-joi';
import * as Joi from 'joi';
import {
  ALLOWED_ASSET_ACTION_TYPE,
  AssetActionType,
} from 'src/common/types/asset-action.type';

export class ProductServiceLocatioDto {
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
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .uuid()
      .when('actionType', {
        is: Joi.valid(AssetActionType.CREATE),
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
  )
  locationId?: string;

  @ApiPropertyOptional()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ALLOWED_ASSET_ACTION_TYPE))
      .required(),
  )
  actionType: AssetActionType;
}
