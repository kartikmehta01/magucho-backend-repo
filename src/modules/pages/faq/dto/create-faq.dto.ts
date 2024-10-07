import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as Validations } from '../../constants';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateFaqDto {
  @ApiPropertyOptional()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  @JoiSchema([UPDATE], Joi.string().uuid().optional())
  categoryId: string;

  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.FAQ.DTO.TITLE.MIN)
      .max(Validations.FAQ.DTO.TITLE.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.FAQ.DTO.TITLE.MIN)
      .max(Validations.FAQ.DTO.TITLE.MAX)
      .optional(),
  )
  title: string;

  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.FAQ.DTO.DESCRIPTION.MIN)
      .max(Validations.FAQ.DTO.DESCRIPTION.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.FAQ.DTO.DESCRIPTION.MIN)
      .max(Validations.FAQ.DTO.DESCRIPTION.MAX)
      .optional(),
  )
  description?: string;
}
