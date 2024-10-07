import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, JoiSchemaCustomization, UPDATE } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';
import { ScheduleStatus } from 'src/common/types/schedule-status';
import { TaxSlab } from 'src/modules/entities';
import { ValueLabelPair } from '../types/common.type';

@JoiSchemaCustomization((schema) => schema.min(1))
export class CommissionDto {
  @AutoMap()
  basePrice: number;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .positive()
      .less(VALIDATIONS.ASSET.PRICE.DTO.MAX)
      .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
      .optional(),
  )
  minPrice: number;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .positive()
      .less(VALIDATIONS.ASSET.PRICE.DTO.MAX)
      .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
      .optional(),
  )
  maxPrice: number;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .positive()
      .less(VALIDATIONS.ASSET.COMMISSION.DTO.MAX)
      .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
      .optional(),
  )
  commission: number;

  tax: ValueLabelPair<String>;
}

@JoiSchemaCustomization((schema) => schema.min(1))
export class BasePriceDto {
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .positive()
      .less(VALIDATIONS.ASSET.PRICE.DTO.MAX)
      .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
      .required(),
  )
  basePrice: number;
}

@JoiSchemaCustomization((schema) => schema.min(1))
export class PriceOptionDto {
  @AutoMap()
  id: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.PRICE_OPTION.DTO.NAME.MIN)
      .max(VALIDATIONS.PRICE_OPTION.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.PRICE_OPTION.DTO.NAME.MIN)
      .max(VALIDATIONS.PRICE_OPTION.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.PRICE_OPTION.DTO.DESCRIPTION.MIN)
      .max(VALIDATIONS.PRICE_OPTION.DTO.DESCRIPTION.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.PRICE_OPTION.DTO.DESCRIPTION.MIN)
      .max(VALIDATIONS.PRICE_OPTION.DTO.DESCRIPTION.MAX)
      .optional(),
  )
  description: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.number()
      .positive()
      .less(VALIDATIONS.ASSET.PRICE.DTO.MAX)
      .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.number()
      .positive()
      .less(VALIDATIONS.ASSET.PRICE.DTO.MAX)
      .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
      .optional(),
  )
  price: number;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema([CREATE], Joi.boolean().default(false).optional())
  @JoiSchema([UPDATE], Joi.boolean().optional())
  isDefault: boolean;

  // @ApiPropertyOptional()
  // @JoiSchema([UPDATE], Joi.number().optional().default(false))
  // updateExisting: boolean;
}
