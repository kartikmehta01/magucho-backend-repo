import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, CREATE, JoiSchemaOptions } from 'nestjs-joi';
import {
  STRING_VALIDATION_MESSAGE,
  SCHEMA_VALIDATIONS,
  VALIDATIONS,
} from 'src/common/constants';
import { SCHEMA_VALIDATIONS as Validations } from '../constants';
import { ViewCompanyDto } from 'src/modules/company/dto/view-company.dto';
import { UserInfoDto } from 'src/modules/user/dto/user-info.dto';
import { VendorRequestStatus } from 'src/common/types/vendor-request-status';
import { OrganizationType } from 'src/common/types/organization.type';
import { VerificationItemDto } from 'src/modules/kyc/dto/verification.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class VendorRequestDto {
  @AutoMap()
  id: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .email()
      .max(Validations.VENDOR_REQUEST.DTO.EMAIL.MAX)
      .required(),
  )
  email: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .max(Validations.VENDOR_REQUEST.DTO.NAME.MAX)
      .min(Validations.VENDOR_REQUEST.DTO.NAME.MIN)
      .required(),
  )
  name: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.COUNTRY_CODE.reg, VALIDATIONS.COUNTRY_CODE.name)
      .valid(...Object.values(VALIDATIONS.COUNTRY_CODE.allowedValues))
      .required(),
  )
  countryCode?: string;

  @ApiPropertyOptional()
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
      .min(Validations.VENDOR_REQUEST.DTO.DESCRIPTION.MIN)
      .max(Validations.VENDOR_REQUEST.DTO.DESCRIPTION.MAX)
      .required(),
  )
  description: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.VENDOR_REQUEST.DTO.WEBSITE.MIN)
      .max(Validations.VENDOR_REQUEST.DTO.WEBSITE.MAX)
      .regex(VALIDATIONS.URL.reg, VALIDATIONS.URL.name)
      .optional()
      .allow('', null)
      .messages({
        'string.pattern.name': VALIDATIONS.URL.message('Website'),
        ...STRING_VALIDATION_MESSAGE.minMessage('Website', '{#limit}'),
        ...STRING_VALIDATION_MESSAGE.maxMessage('Website', '{#limit}'),
      }),
  )
  website?: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(SCHEMA_VALIDATIONS.BUSINESS_INDUSTRY.VALUE.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.BUSINESS_INDUSTRY.VALUE.DTO.MAX)
      .optional()
      .allow('', null)
      .messages({
        'string.pattern.name':
          VALIDATIONS.ALPHABET.message('Business Industry'),
        ...STRING_VALIDATION_MESSAGE.minMessage(
          'Business Industry',
          '{#limit}',
        ),
        ...STRING_VALIDATION_MESSAGE.maxMessage(
          'Business Industry',
          '{#limit}',
        ),
      }),
  )
  businessIndustry?: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(OrganizationType))
      .required(),
  )
  organizationType: string;

  phone: string;

  @AutoMap()
  companyId: string;

  @AutoMap()
  vendorId: string;

  @AutoMap()
  company: ViewCompanyDto;

  @AutoMap()
  vendor: UserInfoDto;

  @AutoMap()
  status: VendorRequestStatus;

  @AutoMap()
  createdAt: Date;

  verifications: VerificationItemDto[];
}
