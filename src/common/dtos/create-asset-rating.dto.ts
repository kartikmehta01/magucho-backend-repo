import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from 'src/common/constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CreateAssetRatingDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.string().uuid().required())
  ratingAttributeId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.number()
      .integer()
      .min(SCHEMA_VALIDATIONS.ASSET_RATING.RATING.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.ASSET_RATING.RATING.DTO.MAX)
      .required(),
  )
  value: number;
}
