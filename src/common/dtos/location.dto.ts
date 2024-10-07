import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from '../constants';
import * as Joi from 'joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class Location {
  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.string().max(SCHEMA_VALIDATIONS.LOCATION.DTO.NAME.MAX).required(),
  )
  name: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.string().max(SCHEMA_VALIDATIONS.LOCATION.DTO.ADDRESS.MAX).required(),
  )
  address: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.LAT.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.LAT.MAX)
      .optional()
      .allow(null),
  )
  lat: number;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.number()
      .min(SCHEMA_VALIDATIONS.LOCATION.DTO.LONG.MIN)
      .max(SCHEMA_VALIDATIONS.LOCATION.DTO.LONG.MAX)
      .optional()
      .allow(null),
  )
  long: number;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.string().max(SCHEMA_VALIDATIONS.LOCATION.DTO.CITY.MAX).required(),
  )
  city: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.string().max(SCHEMA_VALIDATIONS.LOCATION.DTO.STATE.MAX).required(),
  )
  state: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(Joi.number().optional())
  order: number;
}

export class LocationDto_ {
  @ApiProperty({ type: () => Location, isArray: true })
  @JoiSchema([Location], (arraySchema: Joi.ArraySchema<Location>) =>
    arraySchema.optional(),
  )
  locations: Location[];
}
