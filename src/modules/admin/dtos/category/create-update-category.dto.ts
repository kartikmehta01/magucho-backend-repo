import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import {
  SCHEMA_VALIDATIONS as CategorySchemaValidations,
  CATEGORY_ENTITY_CONSTANTS,
} from '../../constants';
import { SCHEMA_VALIDATIONS as ImageSchemaValidations } from 'src/common/constants';
import * as Joi from 'joi';
import { CreateImageDto } from 'src/common/dtos/create-image.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateUpdateCategoryDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(CategorySchemaValidations.CATEGORY.DTO.NAME.MIN)
      .max(CategorySchemaValidations.CATEGORY.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(CategorySchemaValidations.CATEGORY.DTO.NAME.MIN)
      .max(CategorySchemaValidations.CATEGORY.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(CategorySchemaValidations.CATEGORY.DTO.DESCRIPTION.MIN)
      .max(CategorySchemaValidations.CATEGORY.DTO.DESCRIPTION.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(CategorySchemaValidations.CATEGORY.DTO.DESCRIPTION.MIN)
      .max(CategorySchemaValidations.CATEGORY.DTO.DESCRIPTION.MAX)
      .optional(),
  )
  description: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(CategorySchemaValidations.CATEGORY.DTO.SHORT_DESCRIPTION.MIN)
      .max(CategorySchemaValidations.CATEGORY.DTO.SHORT_DESCRIPTION.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(CategorySchemaValidations.CATEGORY.DTO.SHORT_DESCRIPTION.MIN)
      .max(CategorySchemaValidations.CATEGORY.DTO.SHORT_DESCRIPTION.MAX)
      .optional(),
  )
  shortDescription: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.number()
      .min(0)
      .integer()
      .optional()
      .default(CATEGORY_ENTITY_CONSTANTS.DEFAULT_DISPLAY_PRIORITY),
  )
  @JoiSchema(
    [UPDATE],
    Joi.number()
      .integer()
      .min(CategorySchemaValidations.CATEGORY.DTO.DISPLAY_PRIORITY.MIN)
      .max(CategorySchemaValidations.CATEGORY.DTO.DISPLAY_PRIORITY.MAX)
      .optional(),
  )
  displayPriority?: number;

  @AutoMap()
  @ApiPropertyOptional({ type: [CreateImageDto], required: true })
  @AutoMap(() => CreateImageDto)
  @JoiSchema([CREATE], [CreateImageDto], (arraySchema) =>
    arraySchema.required(),
  )
  @JoiSchema([UPDATE], [CreateImageDto], (arraySchema) =>
    arraySchema.optional(),
  )
  categoryImages: CreateImageDto[];
}
