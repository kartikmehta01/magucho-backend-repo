import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import { SCHEMA_VALIDATIONS as TrainingSchema } from 'src/common/constants';
import { ListingStatus } from 'src/common/types/listing-status';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';
import { Location } from 'src/common/dtos/location.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateTrainingDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(TrainingSchema.ASSET.NAME.DTO.MIN)
      .max(TrainingSchema.ASSET.NAME.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(TrainingSchema.ASSET.NAME.DTO.MIN)
      .max(TrainingSchema.ASSET.NAME.DTO.MAX)
      .optional(),
  )
  name: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .min(TrainingSchema.ASSET.DESCRIPTION.DTO.MIN)
      .max(TrainingSchema.ASSET.DESCRIPTION.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .min(TrainingSchema.ASSET.DESCRIPTION.DTO.MIN)
      .max(TrainingSchema.ASSET.DESCRIPTION.DTO.MAX)
      .optional(),
  )
  description: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .min(TrainingSchema.ASSET.SHORT_DESCRIPTION.DTO.MIN)
      .max(TrainingSchema.ASSET.SHORT_DESCRIPTION.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .min(TrainingSchema.ASSET.SHORT_DESCRIPTION.DTO.MIN)
      .max(TrainingSchema.ASSET.SHORT_DESCRIPTION.DTO.MAX)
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
        .min(TrainingSchema.ASSET_IMAGE.MIN_COUNT)
        .max(TrainingSchema.ASSET_IMAGE.MAX_COUNT)
        .required(),
  )
  @JoiSchema(
    [UPDATE],
    [CreateImageDto],
    (arraySchema: Joi.ArraySchema<CreateImageDto>) => arraySchema.optional(),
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
      .less(TrainingSchema.ASSET.PRICE.DTO.MAX)
      .precision(TrainingSchema.ASSET.PRICE.DTO.PRECISION)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.number()
      .positive()
      .less(TrainingSchema.ASSET.PRICE.DTO.MAX)
      .precision(TrainingSchema.ASSET.PRICE.DTO.PRECISION)
      .optional(),
  )
  bookingPrice: number; // validation for max?

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.date().iso().optional()) //TODO:Dependency error
  startDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.date()
      .iso()
      .when('startDate', {
        is: Joi.exist(),
        then: Joi.date().iso().min(Joi.ref('startDate')).optional(),
        otherwise: Joi.forbidden(),
      }),
  )
  endDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.number()
      .positive()
      .max(TrainingSchema.ASSET.QUANTITY.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.number()
      .positive()
      .max(TrainingSchema.ASSET.QUANTITY.DTO.MAX)
      .optional(),
  )
  quantity: number;

  @ApiPropertyOptional({ type: Location })
  @AutoMap()
  @JoiSchema([CREATE], Location, (schema) => schema.required())
  @JoiSchema([UPDATE], Location, (schema) => schema.optional())
  primaryLocation: Location;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.number()
      .min(0)
      .optional()
      .default(TrainingSchema.ASSET.DISPLAY_PRIORITY.DTO.DEFAULT),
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

  @AutoMap()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  @JoiSchema([UPDATE], Joi.string().uuid().optional())
  taxSlabId: string;

  @AutoMap()
  slug: string;
}
