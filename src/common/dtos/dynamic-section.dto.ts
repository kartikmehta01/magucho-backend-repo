import { AutoMap } from '@automapper/classes';
import {
  NUMBER_VALIDATION_MESSAGE,
  SCHEMA_VALIDATIONS,
  STRING_VALIDATION_MESSAGE,
} from '../constants';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JoiSchema } from 'nestjs-joi';
import * as Joi from 'joi';

export class DynamicSectionDto {
  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .max(SCHEMA_VALIDATIONS.DYNAMIC_SECTION.TITLE.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.DYNAMIC_SECTION.TITLE.DTO.MIN)
      .required()
      .messages({
        ...STRING_VALIDATION_MESSAGE.minMessage('Title', '{#limit}'),
        ...STRING_VALIDATION_MESSAGE.maxMessage('Title', '{#limit}'),
      }),
  )
  title: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .positive()
      .default(1)
      .messages({
        ...NUMBER_VALIDATION_MESSAGE.number('Order'),
        ...NUMBER_VALIDATION_MESSAGE.positive('Order'),
      }),
  )
  order: number;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .max(SCHEMA_VALIDATIONS.DYNAMIC_SECTION.DESCRIPTION.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.DYNAMIC_SECTION.DESCRIPTION.DTO.MIN)
      .required()
      .messages({
        ...STRING_VALIDATION_MESSAGE.minMessage('Description', '{#limit}'),
        ...STRING_VALIDATION_MESSAGE.maxMessage('Description', '{#limit}'),
      }),
  )
  description: string;
}
