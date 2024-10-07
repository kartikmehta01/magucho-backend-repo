import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { type } from 'os';
import { AssetType } from 'src/common/types/asset.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class DeleteReferralRequestDto {
  @ApiProperty({ enum: AssetType })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(AssetType))
      .required(),
  )
  assetType: AssetType;
}
