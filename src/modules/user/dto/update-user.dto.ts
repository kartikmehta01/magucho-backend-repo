import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  JoiSchema,
  CREATE,
  UPDATE,
  JoiSchemaOptions,
  JoiSchemaCustomization,
} from 'nestjs-joi';
import { DATE_VALIDATION_MESSAGE, VALIDATIONS } from 'src/common/constants';
import { PublicFileDto } from 'src/common/dtos/file.dto';
import { UserDetailsDto } from './user-details.dto';
import { AddressDto } from 'src/common/dtos/address.dto';
import { VerificationStatus } from 'src/common/types/kyc.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class UpdateUserDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .trim()
      .min(3)
      .max(50)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .trim()
      .min(3)
      .max(50),
  )
  firstName: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .max(50)
      .min(2)
      .optional()
      .allow(null),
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
      .allow(null),
  )
  countryCode?: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.PHONE.reg, VALIDATIONS.PHONE.name)
      .optional()
      .allow(null, ''),
  )
  contactNumber?: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(PublicFileDto, (schema) => schema.optional())
  profilePic?: PublicFileDto;

  @AutoMap()
  @ApiPropertyOptional({ type: Date, pattern: 'YYYY-MM-DD' })
  @JoiSchema(
    [UPDATE],
    Joi.date()
      .iso()
      .messages(DATE_VALIDATION_MESSAGE.format('Date of Birth'))
      .optional(),
  )
  dateOfBirth?: Date;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema([UPDATE], UserDetailsDto, (schema) => schema.optional())
  userDetails: UserDetailsDto;

  @ApiPropertyOptional({ type: AddressDto, required: true })
  @AutoMap(() => AddressDto)
  @JoiSchema([UPDATE], AddressDto, (schema) => schema.optional())
  addresses: AddressDto[];

  @AutoMap()
  isIdentityVerified: boolean;
  @AutoMap()
  isAddressVerified: boolean;
  @AutoMap()
  isPhoneVerified: boolean;
  @AutoMap()
  password: string;
  @AutoMap()
  passwordResetToken: string;
  @AutoMap()
  kycStatus: VerificationStatus;
}
