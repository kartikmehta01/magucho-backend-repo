import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class AssetRefundPolicyDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.number()
      .integer()
      .min(VALIDATIONS.ASSET_REFUND_POLICY.VALUE.DTO.MIN)
      .max(VALIDATIONS.ASSET_REFUND_POLICY.VALUE.DTO.MAX)
      .required(),
  )
  value: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.string().uuid().optional())
  id?: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.number()
      .integer()
      .min(VALIDATIONS.ASSET_REFUND_POLICY.DAYS.DTO.MIN)
      .max(VALIDATIONS.ASSET_REFUND_POLICY.DAYS.DTO.MAX)
      .required(),
  )
  days: number;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.number()
      .integer()
      .min(VALIDATIONS.ASSET_REFUND_POLICY.HOURS.DTO.MIN)
      .max(VALIDATIONS.ASSET_REFUND_POLICY.HOURS.DTO.MAX)
      .required(),
  )
  hours: number;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.number()
      .integer()
      .min(VALIDATIONS.ASSET_REFUND_POLICY.ORDER.DTO.MIN)
      .max(VALIDATIONS.ASSET_REFUND_POLICY.ORDER.DTO.MAX)
      .required(),
  )
  order: number;
}

export class AssetRefundPolicyDto_ {
  @AutoMap()
  @JoiSchema(
    [AssetRefundPolicyDto],
    (arraySchema: Joi.ArraySchema<AssetRefundPolicyDto>) =>
      arraySchema
        .max(VALIDATIONS.ASSET_REFUND_POLICY.MAX_ITEMS)
        .when(Joi.ref('nonRefundable'), {
          is: Joi.valid(false),
          then: arraySchema.required(),
          otherwise: arraySchema.optional(),
        }),
  )
  policies: AssetRefundPolicyDto[];

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    Joi.string()
      .min(VALIDATIONS.ASSET.REFUND_REMARKS.DTO.MIN)
      .max(VALIDATIONS.ASSET.REFUND_REMARKS.DTO.MAX)
      .allow(null, '')
      .optional(),
  )
  refundRemarks: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(Joi.boolean().optional())
  nonRefundable: boolean;
}
