import { AutoMap } from '@automapper/classes';
import { UploadFile } from 'src/common/dtos/upload-file.dto';
import { DynamicSectionDto } from 'src/common/dtos/dynamic-section.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CREATE, JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as CommonSchema } from 'src/common/constants';
import {
  ALLOWED_ASSET_ACTION_TYPE,
  AssetActionType,
} from 'src/common/types/asset-action.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class AssetInfoSectionDto extends DynamicSectionDto {
  @ApiProperty()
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

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(ALLOWED_ASSET_ACTION_TYPE))
      .required(),
  )
  actionType: AssetActionType;
}

export class AssetInfoSectionDto_ {
  @ApiProperty({ type: () => AssetInfoSectionDto, isArray: true })
  @JoiSchema(
    [AssetInfoSectionDto],
    (arraySchema: Joi.ArraySchema<AssetInfoSectionDto>) =>
      arraySchema.required(),
  )
  sections: AssetInfoSectionDto[];
}
