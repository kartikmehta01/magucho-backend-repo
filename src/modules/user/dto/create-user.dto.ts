import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, CREATE, UPDATE, JoiSchemaOptions } from 'nestjs-joi';
import { AuthType } from 'src/authentication/dto/auth-data';
import {
  DATE_VALIDATION_MESSAGE,
  SCHEMA_VALIDATIONS,
  STRING_VALIDATION_MESSAGE,
  VALIDATIONS,
} from 'src/common/constants';
import { Role } from 'src/common/types/role';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CreateUserDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema([CREATE], Joi.string().trim().email().required())
  email?: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.PASSWORD.reg, VALIDATIONS.PASSWORD.name)
      .when('userType', {
        is: Joi.valid(Role.CUSTOMER, null),
        then: Joi.required(),
        otherwise: Joi.forbidden(),
      })
      .messages({
        'string.pattern.name': VALIDATIONS.PASSWORD.message('Password'),
      }),
  )
  password?: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(SCHEMA_VALIDATIONS.USER.NAME.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.USER.NAME.DTO.MAX)
      .required()
      .messages({
        'string.pattern.name': VALIDATIONS.ALPHABET.message('First Name'),
        ...STRING_VALIDATION_MESSAGE.minMessage('First Name', '{#limit}'),
        ...STRING_VALIDATION_MESSAGE.maxMessage('First Name', '{#limit}'),
      }),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(SCHEMA_VALIDATIONS.USER.NAME.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.USER.NAME.DTO.MAX)
      .messages({
        'string.pattern.name': VALIDATIONS.ALPHABET.message('First Name'),
        ...STRING_VALIDATION_MESSAGE.minMessage('First Name', '{#limit}'),
        ...STRING_VALIDATION_MESSAGE.maxMessage('First Name', '{#limit}'),
      }),
  )
  firstName?: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(SCHEMA_VALIDATIONS.USER.NAME.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.USER.NAME.DTO.MAX)
      .optional()
      .allow('', null)
      .messages({
        'string.pattern.name': VALIDATIONS.ALPHABET.message('Last Name'),
        ...STRING_VALIDATION_MESSAGE.minMessage('Last Name', '{#limit}'),
        ...STRING_VALIDATION_MESSAGE.maxMessage('Last Name', '{#limit}'),
      }),
  )
  lastName?: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.COUNTRY_CODE.reg, VALIDATIONS.COUNTRY_CODE.name)
      .valid(...Object.values(VALIDATIONS.COUNTRY_CODE.allowedValues))
      .optional()
      .allow(null)
      .messages({
        'string.pattern.name': VALIDATIONS.COUNTRY_CODE.message('Country Code'),
      }),
  )
  countryCode?: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.PHONE.reg, VALIDATIONS.PHONE.name)
      .optional()
      .allow('', null)
      .messages({
        'string.pattern.name': VALIDATIONS.PHONE.message('Contact Number'),
      }),
  )
  contactNumber?: string;

  userType?: Role;

  @AutoMap()
  @JoiSchema([UPDATE], Joi.boolean())
  isEmailVerified?: boolean;

  @AutoMap()
  authType?: AuthType;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.date()
      .iso()
      .messages(DATE_VALIDATION_MESSAGE.format('Date of Birth'))
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.date()
      .iso()
      .messages(DATE_VALIDATION_MESSAGE.format('Date of Birth'))
      .optional(),
  )
  dateOfBirth?: Date;

  companyId?: string;

  isExistingUser?: boolean;

  @AutoMap()
  isVendor?: boolean;

  @AutoMap()
  id?: string;
}
