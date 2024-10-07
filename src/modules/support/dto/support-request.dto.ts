import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, CREATE, UPDATE, JoiSchemaOptions } from 'nestjs-joi';
import { ISupportRequest } from '../interfaces/support-request.interface';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import { SCHEMA_VALIDATIONS } from '../constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class SupportRequestDto implements Partial<ISupportRequest> {
  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(Validations.USER.EMAIL.ENTITY.MAX)
      .email()
      .required(),
  )
  email: string;

  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.REQUEST.SUBJECT.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.REQUEST.SUBJECT.DTO.MIN)
      .required(),
  )
  subject: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.REQUEST.QUERY.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.REQUEST.QUERY.DTO.MIN)
      .required(),
  )
  query: string;
}
