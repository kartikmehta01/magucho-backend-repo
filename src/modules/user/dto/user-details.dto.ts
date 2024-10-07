import { AutoMap } from '@automapper/classes';
import { ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import { MaritalStatus } from 'src/common/types/marital-status.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class UserDetailsDto {
  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(MaritalStatus), null)
      .optional(),
  )
  maritalStatus: MaritalStatus | null;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema([UPDATE], Joi.number().min(0).max(20).allow(null))
  children: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.array().items(Joi.string().max(25)).max(15).optional())
  interests: string[];
}
