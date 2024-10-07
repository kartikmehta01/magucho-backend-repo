import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import {
  ALLOWED_BOOKING_STATUS,
  BookingStatusType,
} from 'src/common/types/booking-status.type';
import { SCHEMA_VALIDATIONS as Validations } from '../constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class UpdateBookingStatusDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema([UPDATE], Joi.string().uuid().required())
  bookingStatusId: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.BOOKING_HISTORY.DTO.REMARKS.MIN)
      .max(Validations.BOOKING_HISTORY.DTO.REMARKS.MAX)
      .optional()
      .allow(null),
  )
  remarks: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.boolean())
  notify: boolean;
}
