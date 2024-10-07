import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchemaOptions, JoiSchema } from 'nestjs-joi';
import { VALIDATIONS } from 'src/common/constants';
import { Role } from 'src/common/types/role';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ResetPasswordVerifyTokenDto {
  @ApiProperty()
  @JoiSchema(Joi.string().required())
  token: string;
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ResetPasswordRequestDto {
  @ApiProperty()
  @JoiSchema(Joi.string().email().required())
  email: string;

  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .optional()
      .valid(...Object.values(Role))
      .messages({
        'any.only': 'Provided role does not exist.',
      }),
  )
  role?: Role;
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ResetPasswordDto {
  @ApiProperty()
  @JoiSchema(Joi.string().required())
  token?: string;

  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .regex(VALIDATIONS.PASSWORD.reg, VALIDATIONS.PASSWORD.name)
      .required(),
  )
  password: string;

  email?: string;
}
