import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from 'src/common/constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CreateReviewCommentDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.DTO.MAX)
      .required(),
  )
  comment: string;
}
