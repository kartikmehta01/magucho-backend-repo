import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import { ScheduleStatus } from 'src/common/types/schedule-status';
import { ScheduledSlotDto } from './scheduled-slot.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class AssetScheduleDto {
  @AutoMap()
  id: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.date()
      .iso()
      .greater(Date.now())
      .message('Start date must be a future date')
      .required(),
  ) //TODO:Dependency error
  @JoiSchema(
    [UPDATE],
    Joi.date()
      .iso()
      .greater(Date.now())
      .message('Start date must be a future date')
      .optional(),
  )
  startDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.date().iso().min(Joi.ref('startDate')).optional())
  @JoiSchema(
    [UPDATE],
    Joi.date()
      .iso()
      .greater(Date.now())
      .message('End date must be a future date')
      .optional(),
  )
  endDate?: Date;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(ScheduleStatus))
      .default(ScheduleStatus.AVAILABLE)
      .optional(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ScheduleStatus))
      .optional(),
  )
  status: string;

  duration: number;

  isHistorical: Boolean;

  scheduledSlots: ScheduledSlotDto[];
}

export class AssetScheduleDto_ {
  @AutoMap()
  startDate: Date;

  @AutoMap()
  endDate: Date;

  @AutoMap()
  isMultiday: boolean;

  @AutoMap()
  isRecurring: boolean;

  @AutoMap()
  duration: number;

  @AutoMap()
  schedule: AssetScheduleDto[];
}
