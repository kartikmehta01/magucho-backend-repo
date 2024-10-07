import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import * as Joi from 'joi';
import { PAGINATION } from 'src/common/constants';

export enum CategorySortType {
  POPULARITY = 'POPULARITY',
  NAME_ASCENDING = 'NAME_ASCENDING',
  NAME_DESCENDING = 'NAME_DESCENDING',
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CategoryFilterDto {
  @ApiProperty({ required: false })
  @JoiSchema(Joi.string().trim().allow(null, '').optional())
  search?: string;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().min(1).default(PAGINATION.PAGE).optional())
  page?: number;

  @ApiProperty({ required: false })
  @JoiSchema(Joi.number().min(1).default(PAGINATION.LIMIT).optional())
  pageSize?: number;

  @ApiProperty({ required: false, enum: CategorySortType })
  @JoiSchema(
    Joi.string()
      .optional()
      .allow(null, '')
      .valid(...Object.values(CategorySortType)),
  )
  sort?: CategorySortType;
}
