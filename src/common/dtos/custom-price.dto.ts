import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';

export class CustomPriceDto {
  @AutoMap()
  @ApiProperty()
  @JoiSchema(Joi.string().guid().optional().allow(null))
  id: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(Joi.string().guid().required())
  priceOptionId: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .positive()
      .less(VALIDATIONS.ASSET.PRICE.DTO.MAX)
      .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
      .required(),
  )
  price: number;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(Joi.boolean().optional())
  isActive: boolean;
  @AutoMap()
  name: string;

  @AutoMap()
  description: string;

  @AutoMap()
  isDefault: boolean;
}
