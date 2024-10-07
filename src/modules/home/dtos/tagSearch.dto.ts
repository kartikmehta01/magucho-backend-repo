import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { AssetType } from 'src/common/types/asset.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class TagSearch {
  @ApiProperty()
  @JoiSchema(
    Joi.string().valid(AssetType.EXPERIENCE, AssetType.TRAINING).required(),
  )
  assetType: AssetType;

  @ApiPropertyOptional()
  @JoiSchema(Joi.string().min(1).trim().optional())
  search?: string;
}
