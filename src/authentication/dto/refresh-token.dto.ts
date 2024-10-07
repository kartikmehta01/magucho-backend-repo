import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class RefreshTokenDto {
  @ApiProperty()
  @JoiSchema(Joi.string().required())
  refreshToken: string;
}
