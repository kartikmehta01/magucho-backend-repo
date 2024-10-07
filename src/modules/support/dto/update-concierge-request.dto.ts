import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import {
  ALLOWED_CONCIERGE_REQUEST_STATUS,
  ConciergeRequestStatus,
} from 'src/common/types/concierge-request-status';
import { SCHEMA_VALIDATIONS } from '../constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class UpdateConciergeRequestDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ALLOWED_CONCIERGE_REQUEST_STATUS))
      .required(),
  )
  status: ConciergeRequestStatus;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .max(SCHEMA_VALIDATIONS.REQUEST.REMARKS.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.REQUEST.REMARKS.DTO.MIN)
      .required(),
  )
  remarks: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([UPDATE], Joi.boolean().optional().default(false))
  notifyUser: boolean;
}
