import { AutoMap } from '@automapper/classes';
import { ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { ListingStatus } from 'src/common/types/listing-status';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { Location } from 'src/common/dtos/location.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateProductDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.ASSET.NAME.DTO.MIN)
      .max(VALIDATIONS.ASSET.NAME.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(VALIDATIONS.ASSET.NAME.DTO.MIN)
      .max(VALIDATIONS.ASSET.NAME.DTO.MAX)
      .optional(),
  )
  name: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .min(VALIDATIONS.ASSET.DESCRIPTION.DTO.MIN)
      .max(VALIDATIONS.ASSET.DESCRIPTION.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .min(VALIDATIONS.ASSET.DESCRIPTION.DTO.MIN)
      .max(VALIDATIONS.ASSET.DESCRIPTION.DTO.MAX)
      .optional(),
  )
  description: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .min(VALIDATIONS.ASSET.SHORT_DESCRIPTION.DTO.MIN)
      .max(VALIDATIONS.ASSET.SHORT_DESCRIPTION.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .min(VALIDATIONS.ASSET.SHORT_DESCRIPTION.DTO.MIN)
      .max(VALIDATIONS.ASSET.SHORT_DESCRIPTION.DTO.MAX)
      .optional(),
  )
  shortDescription: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  @JoiSchema([UPDATE], Joi.string().uuid().optional())
  categoryId: string;

  @AutoMap()
  companyId: string;

  @AutoMap()
  @ApiPropertyOptional({ type: [CreateImageDto], required: true })
  @AutoMap(() => CreateImageDto)
  @JoiSchema(
    [CREATE],
    [CreateImageDto],
    (arraySchema: Joi.ArraySchema<CreateImageDto>) =>
      arraySchema
        .min(VALIDATIONS.ASSET_IMAGE.MIN_COUNT)
        .max(VALIDATIONS.ASSET_IMAGE.MAX_COUNT)
        .required(),
  )
  @JoiSchema(
    [UPDATE],
    [CreateImageDto],
    (arraySchema: Joi.ArraySchema<CreateImageDto>) =>
      arraySchema
        .min(VALIDATIONS.ASSET_IMAGE.MIN_COUNT)
        .max(VALIDATIONS.ASSET_IMAGE.MAX_COUNT)
        .optional(),
  )
  images: CreateImageDto[];

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.array().items(Joi.string()).optional())
  tags: string[];

  @ApiPropertyOptional()
  @AutoMap()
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
  basePrice: number;

  @ApiPropertyOptional()
  @AutoMap()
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
  actualPrice: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.number().positive().required())
  @JoiSchema([UPDATE], Joi.number().positive().optional())
  minDays: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.number().positive().min(Joi.ref('minDays')).required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.number().positive().min(Joi.ref('minDays')).optional(),
  )
  maxDays: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.number().min(0).default(0))
  @JoiSchema([UPDATE], Joi.number().positive().optional())
  turnAround: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.number().min(0).default(0))
  @JoiSchema([UPDATE], Joi.number().positive().optional())
  deliveryTime: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.date().iso().optional())
  @JoiSchema([UPDATE], Joi.date().iso().optional()) //TODO:Dependency error
  startDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.date().iso().min(Joi.ref('startDate')).optional())
  @JoiSchema(
    [UPDATE],
    Joi.date()
      .iso()
      .when('startDate', {
        is: Joi.exist(),
        then: Joi.date().iso().min(Joi.ref('startDate')).required(),
        otherwise: Joi.forbidden(),
      }),
  )
  endDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  // @JoiSchema(
  //   [CREATE],
  //   Joi.number().positive().max(VALIDATIONS.ASSET.QUANTITY.DTO.MAX).required(),
  // )
  // @JoiSchema(
  //   [UPDATE],
  //   Joi.number().positive().max(VALIDATIONS.ASSET.QUANTITY.DTO.MAX).optional(),
  // )
  @JoiSchema(Joi.number().default(1).forbidden())
  quantity: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.number()
      .min(0)
      .optional()
      .default(VALIDATIONS.ASSET.DISPLAY_PRIORITY.DTO.DEFAULT),
  )
  @JoiSchema([UPDATE], Joi.number().min(0).optional())
  displayPriority?: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(ListingStatus))
      .default(ListingStatus.DRAFT)
      .forbidden(),
  )
  @JoiSchema([UPDATE], Joi.string().forbidden())
  status: ListingStatus;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.array().min(1).items(Joi.string().uuid()).required())
  @JoiSchema([UPDATE], Joi.array().min(1).items(Joi.string().uuid()).optional())
  locations: string[];

  @AutoMap()
  @JoiSchema(Joi.string().uuid().required())
  taxSlabId: string;
}
