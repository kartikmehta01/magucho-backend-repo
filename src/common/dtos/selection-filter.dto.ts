import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema } from 'nestjs-joi';
import { customArrayValidation } from '../utility';
import { ASSET_FILTER_CONSTANT } from '../constants';

export class SelectionFilterDto {
  @ApiProperty({ required: false, type: String })
  @JoiSchema(
    customArrayValidation(ASSET_FILTER_CONSTANT.MAX_ARRAY_FILTER).required(),
  )
  select: string[];
}
