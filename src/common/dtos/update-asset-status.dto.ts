import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
} from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class UpdateAssetStatusDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.boolean())
  isActive: boolean;
}
