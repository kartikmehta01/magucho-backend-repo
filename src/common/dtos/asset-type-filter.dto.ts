import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import * as Joi from 'joi';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { AssetType } from 'src/common/types/asset.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class AssetTypeFilterDto extends PaginationFilterDto {
  @ApiProperty({ required: false, enum: AssetType })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(AssetType))
      .optional(),
  )
  assetType?: AssetType;

  @ApiPropertyOptional()
  @JoiSchema(Joi.string().uuid().optional())
  assetId?: string;
}
