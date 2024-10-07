import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as Validations } from '../constants';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { VALIDATIONS } from 'src/common/constants';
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
export class ContactDto {
  @AutoMap()
  id: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.COMPANY_CONTACT.DTO.NAME.MIN)
      .max(Validations.COMPANY_CONTACT.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.COMPANY_CONTACT.DTO.NAME.MIN)
      .max(Validations.COMPANY_CONTACT.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.string().trim().email().optional())
  email: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.COUNTRY_CODE.reg, VALIDATIONS.COUNTRY_CODE.name)
      .valid(...Object.values(VALIDATIONS.COUNTRY_CODE.allowedValues))
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.COUNTRY_CODE.reg, VALIDATIONS.COUNTRY_CODE.name)
      .valid(...Object.values(VALIDATIONS.COUNTRY_CODE.allowedValues))
      .optional(),
  )
  countryCode: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.PHONE.reg, VALIDATIONS.PHONE.name)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.PHONE.reg, VALIDATIONS.PHONE.name)
      .optional(),
  )
  contactNumber: string;

  @AutoMap()
  isEmailVerified: boolean;
  @AutoMap()
  isPhoneVerified: boolean;
  @AutoMap()
  isAdmin: boolean;

  companyId: string;
}
