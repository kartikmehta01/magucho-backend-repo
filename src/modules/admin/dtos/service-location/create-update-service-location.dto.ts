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
  SCHEMA_VALIDATIONS as ImageSchemaValidations,
  SCHEMA_VALIDATIONS,
} from 'src/common/constants';
import * as Joi from 'joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateUpdateServiceLocationDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.ADDRESS.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.ADDRESS.MAX)
      .optional(),
  )
  address: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.number()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.LAT.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.LAT.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.number()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.LAT.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.LAT.MAX)
      .optional(),
  )
  lat: number;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.number()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.LONG.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.LONG.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.number()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.LONG.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.LONG.MAX)
      .optional(),
  )
  long: number;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.CITY.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.CITY.MAX)
      .optional(),
  )
  city: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.STATE.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.STATE.MAX)
      .optional(),
  )
  state: string;
}
