import { AutoMap } from '@automapper/classes';
import { ScheduleStatus } from '../types/schedule-status';
import { CustomPriceDto } from './custom-price.dto';
import { VALIDATIONS } from '../constants';
import {
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
} from 'nestjs-joi';
import * as Joi from 'joi';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ViewWaitlistDto } from 'src/modules/waitlist/dtos/view-waitlist.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class ScheduledSlotDto {
  @AutoMap()
  @JoiSchema(Joi.string().optional())
  id: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(Joi.string().regex(VALIDATIONS.TIME.reg).optional())
  startTime: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(Joi.string().regex(VALIDATIONS.TIME.reg).optional().allow(null))
  endTime: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(Joi.number().positive().optional())
  quantity: number;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(ScheduleStatus))
      .optional(),
  )
  status: ScheduleStatus;

  @ApiProperty({ type: () => [CustomPriceDto], required: false })
  @JoiSchema([CustomPriceDto], (arraySchema) => arraySchema.optional())
  priceOptions?: CustomPriceDto[];

  @AutoMap()
  bookedQuantity: number;

  @AutoMap()
  isAllDay: boolean;

  @AutoMap()
  slotOptionId: string;

  @AutoMap()
  isWaitlisted: boolean;

  @AutoMap()
  waitlist: ViewWaitlistDto[];
}
