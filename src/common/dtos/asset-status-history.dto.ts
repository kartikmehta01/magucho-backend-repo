import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from '../constants';
import * as Joi from 'joi';
import { ListingStatus } from '../types/listing-status';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class AssetStatusHistoryDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ListingStatus))
      .required(),
  )
  status: ListingStatus;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .max(SCHEMA_VALIDATIONS.HISTORY.REMARKS.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.HISTORY.REMARKS.DTO.MIN)
      .optional(),
  )
  remarks: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  id: string;
}
