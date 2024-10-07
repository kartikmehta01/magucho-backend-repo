import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { ClassProperty } from '../types/common.type';
import { PAGINATION } from '../constants';
import { AutoMap } from '@automapper/classes';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class BaseFilterDto<T = {}> {
  constructor() {
    this.where = {};
  }
  @AutoMap()
  @ApiProperty({ required: false })
  @JoiSchema(Joi.string().allow(null, ''))
  search?: string;

  //TODO: Fix this it sould work without schema validation
  @JoiSchema(Joi.any().optional().allow(null, ''))
  searchColumns?: ClassProperty<T> | string[] = [];

  // Can also be inherited from Pagination Filter Dto
  @AutoMap()
  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().positive().optional())
  page?: number = PAGINATION.PAGE;

  @AutoMap()
  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().positive().optional())
  limit?: number = PAGINATION.LIMIT;

  @ApiProperty({ required: false, type: String })
  @JoiSchema(Joi.any().allow(null, ''))
  where?: Partial<T> | { [K in keyof T]?: string | string[] };

  @ApiProperty({ required: false, type: String })
  @JoiSchema(Joi.any().allow(''))
  sort?:
    | { [K in keyof T]: 'ASC' | 'DESC' }[]
    | { [k in string]: 'ASC' | 'DESC' }[];

  select?: ClassProperty<T> | string[];
  relations?:
    | { [K in keyof T]?: boolean | string[] }
    | { [k in string]?: boolean | string[] };
}
