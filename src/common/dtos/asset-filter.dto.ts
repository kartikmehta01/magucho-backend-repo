import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import * as Joi from 'joi';
import { AssetSortType } from '../types/asset-sort.type';
import { customArrayValidation } from '../utility';
import { ListingStatus } from '../types/listing-status';
import { SCHEMA_VALIDATIONS, ASSET_FILTER_CONSTANT } from '../constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class AssetFilterDto {
  @ApiProperty({ required: false })
  @JoiSchema(Joi.string().min(1).trim().empty(false).optional())
  search?: string;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.string().min(1).trim().empty(false).optional())
  serviceLocation?: string;

  @ApiProperty({ required: false, type: String })
  @JoiSchema(
    customArrayValidation(ASSET_FILTER_CONSTANT.MAX_ARRAY_FILTER).optional(),
  )
  categories?: string[];

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().min(0).optional())
  minPrice?: number;

  @ApiProperty({ required: false })
  @JoiSchema(
    Joi.number()
      .min(0)
      .when('minPrice', {
        is: Joi.exist(),
        then: Joi.number().min(Joi.ref('minPrice')),
        otherwise: Joi.number().optional(),
      }),
  )
  maxPrice?: number;

  @ApiProperty({ required: false, type: String })
  @JoiSchema(
    customArrayValidation(ASSET_FILTER_CONSTANT.MAX_ARRAY_FILTER).optional(),
  )
  tags?: string[];

  @ApiProperty({ required: false, type: String })
  @JoiSchema(
    customArrayValidation(ASSET_FILTER_CONSTANT.MAX_ARRAY_FILTER).optional(),
  )
  locations?: string[];

  @ApiProperty({ required: false, type: String })
  @JoiSchema(
    Joi.string()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.CITY.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.CITY.MAX)
      .trim()
      .empty(false)
      .optional(),
  )
  city: string;

  @ApiProperty({ required: false, type: String })
  @JoiSchema(
    Joi.string()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.STATE.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.STATE.MAX)
      .trim()
      .empty(false)
      .optional(),
  )
  state: string;

  @ApiProperty({ required: false, type: String })
  @JoiSchema(
    customArrayValidation(ASSET_FILTER_CONSTANT.MAX_ARRAY_FILTER).optional(),
  )
  vendors?: string[];

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().min(1).optional())
  page?: number;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().min(1).optional())
  pageSize?: number;

  @ApiProperty({ required: false, enum: AssetSortType })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(AssetSortType))
      .optional(),
  )
  sort?: AssetSortType;

  companyId?: string;
  @ApiProperty({ required: false, enum: ListingStatus })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(ListingStatus))
      .optional(),
  )
  status?: ListingStatus;

  @ApiProperty({ required: false, type: Date })
  @JoiSchema(
    Joi.date()
      .iso()
      .greater(Date.now())
      .message('Start date must be a future date')
      .optional(),
  )
  startDate: Date;

  @ApiProperty({ required: false, type: Date })
  @JoiSchema(
    Joi.when('startDate', {
      is: Joi.exist(),
      then: Joi.date()
        .iso()
        .min(Joi.ref('startDate'))
        .message('End date must be greater than start date')
        .optional(),
      otherwise: Joi.date().iso().optional(),
    }),
  )
  endDate?: Date;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.boolean().optional().default(false))
  showExpired?: boolean;
}
