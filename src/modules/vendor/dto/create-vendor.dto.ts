import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { CREATE, JoiSchema, JoiSchemaCustomization, UPDATE } from 'nestjs-joi';
import { CreateUserDto } from 'src/modules/user/dto/create-user.dto';
import { DATE_VALIDATION_MESSAGE, VALIDATIONS } from 'src/common/constants';

@JoiSchemaCustomization((schema) => schema.min(1))
export class CreateVendorDto extends CreateUserDto {
  @ApiProperty()
  @JoiSchema([CREATE], Joi.string().guid().required())
  @JoiSchema([UPDATE], Joi.string().guid().optional())
  requestId: string;

  @ApiPropertyOptional()
  @JoiSchema([CREATE], Joi.string().trim().email().required())
  @JoiSchema([UPDATE], Joi.string().trim().email().optional())
  email?: string;

  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(3)
      .max(50)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .regex(VALIDATIONS.ALPHABET.reg, VALIDATIONS.ALPHABET.name)
      .min(3)
      .max(50)
      .optional(),
  )
  firstName?: string;

  @ApiPropertyOptional()
  @JoiSchema(Joi.forbidden())
  password?: string;

  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.date()
      .iso()
      .messages(DATE_VALIDATION_MESSAGE.format('Date of Birth'))
      .optional()
      .allow(null),
  )
  dateOfBirth?: Date;
}
