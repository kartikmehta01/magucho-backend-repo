import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from 'src/common/constants';
import {
  ALLOWED_REFERRAL_SOURCE_TYPE,
  ReferralSourceType,
} from '../types/referral-source.type';
import {
  ALLOWED_REFERRAL_REQUEST_STATUS,
  ReferralRequestStatus,
} from '../types/referral-request-status';
import { AssetType } from '../types/asset.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class AssetReferralDto {
  @ApiPropertyOptional({ enum: AssetType })
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(AssetType))
      .forbidden(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(AssetType))
      .required(),
  )
  assetType: AssetType;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .allow(null)
      .min(SCHEMA_VALIDATIONS.ASSET_REFERRAL.MESSAGE.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.ASSET_REFERRAL.MESSAGE.DTO.MAX)
      .optional(),
  )
  message: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(ALLOWED_REFERRAL_SOURCE_TYPE))
      .required(),
  )
  source: ReferralSourceType;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string().default(ReferralRequestStatus.PENDING).forbidden(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ALLOWED_REFERRAL_REQUEST_STATUS))
      .required(),
  )
  requestStatus: ReferralRequestStatus;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string().when('source', {
      is: Joi.valid(ReferralSourceType.REFERRAL),
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),
  )
  referralCode?: string;
}
