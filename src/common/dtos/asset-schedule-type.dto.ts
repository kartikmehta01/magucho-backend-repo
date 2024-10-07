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

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class AssetScheduleTypeDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.boolean().required())
  isMultiday: boolean;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.boolean().required())
  isRecurring: boolean;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    Joi.number().when('isMultiday', {
      is: true,
      then: Joi.number().min(2).required(),
      otherwise: Joi.number().max(1).default(1).optional(),
    }),
  )
  duration: number;
}
