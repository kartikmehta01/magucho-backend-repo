import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import * as Joi from 'joi';
import { PAGINATION } from '../constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class PaginationFilterDto {
  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().min(1).optional())
  page?: number = PAGINATION.PAGE;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().min(1).optional())
  pageSize?: number = PAGINATION.LIMIT;
}
