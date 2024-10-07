import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import * as Joi from 'joi';
import { PAGINATION } from '../constants';
import { BookingStatusType } from '../types/booking-status.type';
import { BookingDateRange, ScheduleDateRange } from '../types/date-range.type';
import { AssetType } from '../types/asset.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class BookingFilterDto {
  @ApiProperty({ required: false })
  @JoiSchema(Joi.string().min(1).trim().empty(false).optional())
  search?: string;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().positive().optional())
  page?: number = PAGINATION.PAGE;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().positive().optional())
  limit?: number = PAGINATION.LIMIT;

  @ApiProperty({ required: false, enum: BookingDateRange })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(BookingDateRange))
      .optional(),
  )
  bookingDateRange?: BookingDateRange;

  @ApiPropertyOptional({ type: Date })
  @JoiSchema(
    Joi.when('bookingDateRange', {
      is: BookingDateRange.CUSTOM,
      then: Joi.date().iso().optional(),
      otherwise: Joi.forbidden(),
    }),
  )
  bookingStartDate: Date;

  @ApiPropertyOptional({ type: Date })
  @JoiSchema(
    Joi.when('bookingDateRange', {
      is: BookingDateRange.CUSTOM,
      then: Joi.when('bookingStartDate', {
        is: Joi.exist(),
        then: Joi.date().iso().min(Joi.ref('bookingStartDate')).optional(),
        otherwise: Joi.date().iso().optional(),
      }),
      otherwise: Joi.forbidden(),
    }),
  )
  bookingEndDate?: Date;

  @ApiProperty({ required: false, enum: ScheduleDateRange })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(ScheduleDateRange))
      .optional(),
  )
  scheduleDateRange?: ScheduleDateRange;

  @ApiPropertyOptional({ type: Date })
  @JoiSchema(
    Joi.when('scheduleDateRange', {
      is: ScheduleDateRange.CUSTOM,
      then: Joi.date().iso().optional(),
      otherwise: Joi.forbidden(),
    }),
  )
  scheduleStartDate: Date;

  @ApiPropertyOptional({ type: Date })
  @JoiSchema(
    Joi.when('scheduleDateRange', {
      is: ScheduleDateRange.CUSTOM,
      then: Joi.when('scheduleStartDate', {
        is: Joi.exist(),
        then: Joi.date().iso().min(Joi.ref('scheduleStartDate')).optional(),
        otherwise: Joi.date().iso().optional(),
      }),
      otherwise: Joi.forbidden(),
    }),
  )
  scheduleEndDate?: Date;

  @ApiProperty({ required: false, enum: BookingStatusType })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(BookingStatusType))
      .optional(),
  )
  status?: BookingStatusType;

  @ApiProperty({ required: true })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(AssetType))
      .required(),
  )
  assetType: AssetType;
}
