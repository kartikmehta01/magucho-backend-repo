import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { AutoMap } from '@automapper/classes';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ReportFilterDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.date().iso().required())
  startDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.date().iso().required())
  endDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.string().uuid().optional())
  companyId: string;
}
