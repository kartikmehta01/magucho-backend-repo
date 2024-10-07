import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as Validations } from '../constants';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  JoiSchema,
  CREATE,
  UPDATE,
  JoiSchemaOptions,
  JoiSchemaCustomization,
} from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class AddressDto {
  @AutoMap()
  id: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.NAME.MIN)
      .max(Validations.LOCATION.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.NAME.MIN)
      .max(Validations.LOCATION.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.ADDRESS.MIN)
      .max(Validations.LOCATION.DTO.ADDRESS.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.ADDRESS.MIN)
      .max(Validations.LOCATION.DTO.ADDRESS.MAX)
      .optional(),
  )
  streetAddress: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.CITY.MIN)
      .max(Validations.LOCATION.DTO.CITY.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.CITY.MIN)
      .max(Validations.LOCATION.DTO.CITY.MAX)
      .optional(),
  )
  city: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.STATE.MIN)
      .max(Validations.LOCATION.DTO.STATE.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.STATE.MIN)
      .max(Validations.LOCATION.DTO.STATE.MAX)
      .optional(),
  )
  state: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.COUNTRY.MIN)
      .max(Validations.LOCATION.DTO.COUNTRY.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.COUNTRY.MIN)
      .max(Validations.LOCATION.DTO.COUNTRY.MAX)
      .optional(),
  )
  country: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.POSTAL_CODE.MIN)
      .max(Validations.LOCATION.DTO.POSTAL_CODE.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.POSTAL_CODE.MIN)
      .max(Validations.LOCATION.DTO.POSTAL_CODE.MAX)
      .optional(),
  )
  postalCode: string;

  @AutoMap()
  isVerified: boolean;
}
