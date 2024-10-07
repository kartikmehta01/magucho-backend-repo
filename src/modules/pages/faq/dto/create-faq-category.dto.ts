import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as CategorySchemaValidations } from '../../constants';
import {
  JoiSchemaOptions,
  JoiSchema,
  CREATE,
  UPDATE,
  JoiSchemaCustomization,
} from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateFaqCategoryDto {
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
}
