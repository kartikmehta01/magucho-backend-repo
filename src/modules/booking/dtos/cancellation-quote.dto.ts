import { AutoMap } from '@automapper/classes';
import { ApiBody, ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
} from 'nestjs-joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { BookingRefundPolicy } from '../entities/booking-refund-policy.entity';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CancellationQuoteDto {
  constructor(policy?: BookingRefundPolicy) {
    if (policy) {
      this.value = policy.value;
      this.days = policy.days;
      this.hours = policy.hours;
      this.order = policy.order;
    }
  }

  @AutoMap()
  bookingAmount?: number;

  // @ApiProperty()
  @AutoMap()
  // @JoiSchema(
  //   Joi.number()
  //     .positive()
  //     .less(VALIDATIONS.ASSET.PRICE.DTO.MAX)
  //     .precision(VALIDATIONS.ASSET.PRICE.DTO.PRECISION)
  //     .required(),
  // )
  refundAmount: number;

  // @ApiProperty()
  @AutoMap()
  // @JoiSchema(
  //   Joi.number()
  //     .integer()
  //     .min(VALIDATIONS.ASSET_REFUND_POLICY.VALUE.DTO.MIN)
  //     .max(VALIDATIONS.ASSET_REFUND_POLICY.VALUE.DTO.MAX)
  //     .required(),
  // )
  value?: number; //refunded percentage

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(VALIDATIONS.BOOKING.DTO.CANCELLATION_REMARKS.MIN)
      .max(VALIDATIONS.BOOKING.DTO.CANCELLATION_REMARKS.MAX)
      .required(),
  )
  comments?: string;

  days?: number;
  hours?: number;
  order?: number;
}
