import { AutoMap } from '@automapper/classes';
import { SCHEMA_VALIDATIONS as Validations } from 'src/common/constants';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  JoiSchema,
  JoiSchemaOptions,
  JoiSchemaCustomization,
} from 'nestjs-joi';
import { AddressDto } from 'src/common/dtos/address.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class UserAddressDto extends AddressDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.ADDRESS.MIN)
      .max(Validations.LOCATION.DTO.ADDRESS.MAX)
      .allow('', null)
      .optional(),
  )
  locality: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .min(Validations.LOCATION.DTO.CITY.MIN)
      .max(Validations.LOCATION.DTO.CITY.MAX)
      .allow('', null)
      .optional(),
  )
  landmark: string;
}
