import { Booking } from 'src/modules/entities';
import { BaseFilterDto } from './base-filter.dto';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import {
  BookingDateRange,
  DateType,
  ScheduleDateRange,
} from '../types/date-range.type';
import * as Joi from 'joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class BookingBaseFilterDto extends BaseFilterDto<Booking> {
  // @ApiProperty({ required: false, enum: BookingDateRange })
  // @JoiSchema(
  //   Joi.string()
  //     .valid(...Object.values(BookingDateRange))
  //     .optional(),
  // )
  bookingDateRange?: BookingDateRange;
  dateRange?: ScheduleDateRange;

  dateType?: DateType;
}
