import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';

export class SecretAuthDto {
  @ApiProperty({ required: true })
  @JoiSchema(Joi.string().required())
  appSecret: string;
}
