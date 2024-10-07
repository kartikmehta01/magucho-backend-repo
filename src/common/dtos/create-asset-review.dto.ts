import { AutoMap } from '@automapper/classes';
import { ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from 'src/common/constants';
import { CreateAssetRatingDto } from 'src/common/dtos/create-asset-rating.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CreateAssetReviewDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .allow(null)
      .min(SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.DTO.MAX)
      .optional(),
  )
  review: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .allow(null)
      .min(SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.ASSET_REVIEW.REVIEW.DTO.MAX)
      .optional(),
  )
  feedback: string;

  @AutoMap()
  @ApiPropertyOptional({ type: [CreateAssetRatingDto], required: true })
  @AutoMap(() => CreateAssetRatingDto)
  @JoiSchema(
    [CREATE],
    [CreateAssetRatingDto],
    (arraySchema: Joi.ArraySchema<CreateAssetRatingDto>) =>
      arraySchema
        .min(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MIN)
        .max(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MAX)
        .required(),
  )
  @JoiSchema(
    [UPDATE],
    [CreateAssetRatingDto],
    (arraySchema: Joi.ArraySchema<CreateAssetRatingDto>) =>
      arraySchema
        .min(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MIN)
        .max(SCHEMA_VALIDATIONS.ASSET_RATING_ATTR.NUMBER.DTO.MAX)
        .optional(),
  )
  ratings: CreateAssetRatingDto[];
}
