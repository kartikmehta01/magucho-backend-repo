import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, CREATE, UPDATE, JoiSchemaOptions } from 'nestjs-joi';
import { VALIDATIONS } from 'src/common/constants';
import { Role } from 'src/common/types/role';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class UpdatePasswordDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .regex(VALIDATIONS.PASSWORD.reg, VALIDATIONS.PASSWORD.name)
      .required(),
  )
  newPassword: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([UPDATE], Joi.string().trim().required())
  oldPassword?: string;
}
