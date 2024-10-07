import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  SCHEMA_VALIDATIONS as Validations,
  VALIDATIONS,
} from '../../../common/constants';
import { JoiSchemaOptions, JoiSchema, CREATE } from 'nestjs-joi';
import { CheckAvailabilityDto } from './checkAvailability.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CheckoutDto extends CheckAvailabilityDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.string().trim().email().required())
  email?: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.COUNTRY_CODE.reg, VALIDATIONS.COUNTRY_CODE.name)
      .valid(...Object.values(VALIDATIONS.COUNTRY_CODE.allowedValues))
      .required(),
  )
  countryCode?: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.PHONE.reg, VALIDATIONS.PHONE.name)
      .required(),
  )
  contactNumber?: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(Validations.USER.NAME.DTO.MIN)
      .max(Validations.USER.NAME.DTO.MAX)
      .required(),
  )
  billingFirstName: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(Validations.USER.NAME.DTO.MIN)
      .max(Validations.USER.NAME.DTO.MAX)
      .optional(),
  )
  billingLastName: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.ADDRESS.MIN)
      .max(Validations.LOCATION.DTO.ADDRESS.MAX)
      .required(),
  )
  billingAddress1: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.ADDRESS.MIN)
      .max(Validations.LOCATION.DTO.ADDRESS.MAX)
      .optional(),
  )
  billingAddress2: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.CITY.MIN)
      .max(Validations.LOCATION.DTO.CITY.MAX)
      .required(),
  )
  billingCity: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.STATE.MIN)
      .max(Validations.LOCATION.DTO.STATE.MAX)
      .required(),
  )
  billingState: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.COUNTRY.MIN)
      .max(Validations.LOCATION.DTO.COUNTRY.MAX)
      .required(),
  )
  billingCountry: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.POSTAL_CODE.MIN)
      .max(Validations.LOCATION.DTO.POSTAL_CODE.MAX)
      .required(),
  )
  billingPostalCode: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.bool().default(false))
  isGift: boolean;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(Validations.BOOKING.DTO.COMMENT.MAX)
      .min(Validations.BOOKING.DTO.COMMENT.MIN)
      .optional(),
  )
  comment: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(Validations.BOOKING.DTO.SOURCE.MAX)
      .min(Validations.BOOKING.DTO.SOURCE.MIN)
      .allow(null)
      .optional(),
  )
  source: string;
}
