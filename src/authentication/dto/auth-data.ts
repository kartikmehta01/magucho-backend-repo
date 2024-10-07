import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, CREATE, UPDATE, JoiSchemaOptions } from 'nestjs-joi';
import { VALIDATIONS } from '../../common/constants';
import { Role } from '../../common/types/role';

export class AuthPayload {
  id: string;
  email: string;
  active_role?: Role;
  active_companyId?: string;
  companies?: CompanyRole[];
}

export class CompanyRole {
  id: string;
  name: string;
  roles: string[];
  isApproved: boolean;
}

export enum AuthType {
  Google = 'GOOGLE',
  Facebook = 'FACEBOOK',
  Password = 'PASSWORD',
  OneTimePassword = 'ONE_TIME_PASSWORD',
}
export const ALLOWED_AUTH_TYPES = Object.keys(AuthType).map(
  (authType) => AuthType[authType],
) as AuthType[];

@JoiSchemaOptions({
  allowUnknown: false,
})
export class LoginDto {
  @ApiProperty()
  @JoiSchema(Joi.string().email().required())
  email: string;

  @ApiProperty()
  @JoiSchema(Joi.string().trim().required())
  password: string;

  @ApiPropertyOptional()
  @JoiSchema(
    Joi.string()
      .optional()
      .valid(...Object.values(Role))
      .messages({
        'any.only': 'Provided role does not exist.',
      }),
  )
  role?: Role;

  @ApiPropertyOptional()
  @JoiSchema(Joi.bool().optional())
  extendExpiry?: boolean;
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class SocialLoginDto {
  @ApiProperty({
    description: `Allowed values: ${ALLOWED_AUTH_TYPES.join(', ')}`,
    default: AuthType.Google,
  })
  @JoiSchema(
    Joi.string()
      .valid(...ALLOWED_AUTH_TYPES)
      .required(),
  )
  authType?: AuthType;

  @ApiProperty()
  @JoiSchema(Joi.string().required())
  authToken?: string;
}

export class SocialLoginInfo {
  idToken: string;
  email?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  picture?: string;
  sub?: string;
}

export class GoogleSignInDto extends SocialLoginInfo {}
