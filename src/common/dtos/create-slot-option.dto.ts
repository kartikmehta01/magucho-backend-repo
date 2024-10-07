import { ApiPropertyOptional } from '@nestjs/swagger';
import { SlotOptionDto } from './slot-option.dto';
import { JoiSchema } from 'nestjs-joi';
import * as Joi from 'joi';

export class CreateSlotOptionDto extends SlotOptionDto {
  @ApiPropertyOptional()
  @JoiSchema(Joi.boolean().default(false).optional())
  updateExistingSchedule: boolean;
}
