import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import {
  VALIDATIONS,
  SCHEMA_VALIDATIONS as Validations,
} from 'src/common/constants';
import { ConciergeRequestStatus } from 'src/common/types/concierge-request-status';
import { ConciergeRequestHistory } from '../entities/concierge-request-history.entity';
import { SCHEMA_VALIDATIONS } from '../constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ConciergeRequestDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  verificationId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string().max(Validations.USER.EMAIL.ENTITY.MAX).email().required(),
  )
  email: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(Validations.USER.FULL_NAME.DTO.MIN)
      .max(Validations.USER.FULL_NAME.DTO.MAX)
      .required(),
  )
  name: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.COUNTRY_CODE.reg, VALIDATIONS.COUNTRY_CODE.name)
      .valid(...Object.values(VALIDATIONS.COUNTRY_CODE.allowedValues))
      .required(),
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
  contactNumber?: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .max(SCHEMA_VALIDATIONS.REQUEST.SUBJECT.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.REQUEST.SUBJECT.DTO.MIN)
      .required(),
  )
  subject: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .max(SCHEMA_VALIDATIONS.REQUEST.QUERY.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.REQUEST.QUERY.DTO.MIN)
      .required(),
  )
  query: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string().default(ConciergeRequestStatus.CREATED).forbidden(),
  )
  status: ConciergeRequestStatus;

  @AutoMap()
  remarks: string;

  @AutoMap()
  notifyUser: boolean;

  @AutoMap()
  id: string;

  @AutoMap()
  requestNumber: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  updatedAt: Date;

  @AutoMap()
  history: ConciergeRequestHistory[];
}
