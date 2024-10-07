import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, JoiSchemaCustomization, UPDATE } from 'nestjs-joi';
import { VALIDATIONS, SCHEMA_VALIDATIONS as Validations } from '../constants';

@JoiSchemaCustomization((schema) => schema.min(1))
export class SlotOptionDto {
  @AutoMap()
  id: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.SLOT_OPTION.DTO.NAME.MIN)
      .max(Validations.SLOT_OPTION.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.SLOT_OPTION.DTO.NAME.MIN)
      .max(Validations.SLOT_OPTION.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema([CREATE], Joi.number().positive().required())
  @JoiSchema([UPDATE], Joi.number().positive().optional())
  quantity: number;

  @AutoMap()
  @ApiProperty()
  @JoiSchema([CREATE], Joi.string().regex(VALIDATIONS.TIME.reg).required())
  @JoiSchema([UPDATE], Joi.string().regex(VALIDATIONS.TIME.reg).optional())
  startTime: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(Joi.string().regex(VALIDATIONS.TIME.reg).optional().allow(null))
  endTime: string;

  @AutoMap()
  isAllDay: boolean;
}
