import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import {
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class AssetRefundRemarksDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .min(VALIDATIONS.ASSET.REFUND_REMARKS.DTO.MIN)
      .max(VALIDATIONS.ASSET.REFUND_REMARKS.DTO.MAX)
      .required(),
  )
  refundRemarks: string;
}
