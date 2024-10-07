import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as Validations } from '../constants';
import { STRING_VALIDATION_MESSAGE, VALIDATIONS } from 'src/common/constants';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import { AutoMap } from '@automapper/classes';
import { AddressDto } from 'src/common/dtos/address.dto';
import { FileDto, PublicFileDto } from 'src/common/dtos/file.dto';
import { OrganizationType } from 'src/common/types/organization.type';
import { VerificationStatus } from 'src/common/types/kyc.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateCompanyDto {
  @ApiProperty()
  @JoiSchema([CREATE], Joi.string().uuid().optional())
  requestId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.COMPANY.DTO.NAME.MIN)
      .max(Validations.COMPANY.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.COMPANY.DTO.NAME.MIN)
      .max(Validations.COMPANY.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema([CREATE], Joi.string().trim().email().required())
  @JoiSchema([UPDATE], Joi.string().trim().email().optional())
  email: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.COMPANY.DTO.NAME.MIN)
      .max(Validations.COMPANY.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.COMPANY.DTO.NAME.MIN)
      .max(Validations.COMPANY.DTO.NAME.MAX)
      .optional(),
  )
  displayName: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.COMPANY.DTO.WEBSITE.MIN)
      .max(Validations.COMPANY.DTO.WEBSITE.MAX)
      .regex(VALIDATIONS.URL.reg, VALIDATIONS.URL.name)
      .optional()
      .allow('', null)
      .messages({
        'string.pattern.name': VALIDATIONS.URL.message('Website'),
        ...STRING_VALIDATION_MESSAGE.minMessage('Website', '{#limit}'),
        ...STRING_VALIDATION_MESSAGE.maxMessage('Website', '{#limit}'),
      }),
  )
  website: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.COMPANY.DTO.DESCRIPTION.MIN)
      .max(Validations.COMPANY.DTO.DESCRIPTION.MAX)
      .allow(null)
      .optional(),
  )
  description: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.string().required())
  @JoiSchema([UPDATE], Joi.string().optional())
  businessIndustry: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(OrganizationType))
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(OrganizationType))
      .optional(),
  )
  organizationType: OrganizationType;

  @ApiPropertyOptional({ type: AddressDto, required: true })
  @AutoMap(() => AddressDto)
  @JoiSchema([UPDATE], AddressDto, (schema) => schema.optional())
  addresses: AddressDto[];

  @ApiPropertyOptional({ type: PublicFileDto })
  @AutoMap(() => PublicFileDto)
  @JoiSchema([UPDATE], PublicFileDto, (schema) => schema.optional().allow({}))
  logo: PublicFileDto;

  @ApiPropertyOptional({ type: FileDto })
  @AutoMap(() => FileDto)
  @JoiSchema([UPDATE], FileDto, (schema) => schema.optional().allow({}))
  signature: FileDto;

  @AutoMap()
  gstNumber: string;

  @AutoMap()
  panNumber: string;

  @AutoMap()
  @ApiPropertyOptional()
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

  @ApiPropertyOptional()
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
  contactNumber?: string;

  isIdentityVerified: boolean;
  isAddressVerified: boolean;
  isPhoneVerified: boolean;
  kycStatus: VerificationStatus;
}
