import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, UPDATE } from 'nestjs-joi';
import { UploadFile } from 'src/common/dtos/upload-file.dto';
import { SCHEMA_VALIDATIONS as CommonSchema } from 'src/common/constants';
import {
  ALLOWED_ASSET_ACTION_TYPE,
  AssetActionType,
} from 'src/common/types/asset-action.type';

export class AssetDocDto extends UploadFile {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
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
    Joi.string()
      .valid(...Object.values(ALLOWED_ASSET_ACTION_TYPE))
      .required(),
  )
  actionType: AssetActionType;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number().positive().default(CommonSchema.ASSET_DOC.ORDER.DEFAULT),
  )
  order: number;
}

export class AssetDocDto_ {
  @ApiProperty({ type: () => AssetDocDto, isArray: true })
  @JoiSchema([AssetDocDto], (arraySchema) => arraySchema.required())
  documents: AssetDocDto[];
}
