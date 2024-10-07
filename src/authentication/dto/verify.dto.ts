import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchemaOptions, JoiSchema } from 'nestjs-joi';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class VerifyAccountDto {
  @ApiProperty()
  @JoiSchema(Joi.string().required())
  token: string;
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class VerifyAccountTokenDto {
  @ApiProperty()
  @JoiSchema(Joi.string().email().required())
  email: string;

  @ApiProperty()
  @JoiSchema(Joi.string().required())
  id: string;
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class VerifyAccountRequestDto {
  @ApiProperty()
  @JoiSchema(Joi.string().email().required())
  email: string;
}

//To be used by ConfirmEmail, ResetPassword send email methods
@JoiSchemaOptions({
  allowUnknown: false,
})
export class AuthVerificationLinkDto {
  @ApiProperty()
  @JoiSchema(Joi.string().email().required())
  email: string;

  @ApiProperty()
  @JoiSchema(Joi.string().email().required())
  token: string;

  firstName?: string;
}
