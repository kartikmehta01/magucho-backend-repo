import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
export class AssetSharingDetailsDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.boolean())
  isRequestOnly: boolean;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.array().items(Joi.string().trim().email()))
  whitelistedEmails?: string[];

  @AutoMap()
  referralUrl: string;

  @AutoMap()
  message_?: string;
}
