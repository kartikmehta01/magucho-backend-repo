import { AutoMap } from '@automapper/classes';
import { ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from 'src/common/constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CreateAssetAttributeDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.LABEL.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.LABEL.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.LABEL.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.LABEL.DTO.MAX)
      .optional(),
  )
  label: string;

  id: string;
}
