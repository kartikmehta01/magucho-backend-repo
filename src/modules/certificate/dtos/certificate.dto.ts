import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as Validations } from '../constants';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { CREATE, JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { AutoMap } from '@automapper/classes';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CertificateDto {
  @ApiProperty()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  bookingId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(VALIDATIONS.USER.FULL_NAME.DTO.MIN)
      .max(VALIDATIONS.USER.FULL_NAME.DTO.MAX)
      .required(),
  )
  fullName: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.CERTIFICATE.DTO.REMARKS.MIN)
      .max(Validations.CERTIFICATE.DTO.REMARKS.MAX)
      .optional()
      .allow(null),
  )
  remarks: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.boolean())
  isPublic?: boolean;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.boolean())
  isDownloadable?: boolean;

  @AutoMap()
  certificate: string;

  @AutoMap()
  id: string;

  @AutoMap()
  userId: string;

  @AutoMap()
  bookingNumber: string;

  @AutoMap()
  companyName: string;

  @AutoMap()
  assetName: string;

  @AutoMap()
  createdAt: Date;
}
