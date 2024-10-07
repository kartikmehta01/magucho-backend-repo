import { ApiPropertyOptional } from '@nestjs/swagger';
import { PriceOptionDto } from './price-option.dto';
import { JoiSchema } from 'nestjs-joi';
import * as Joi from 'joi';

export class CreatePriceOptionDto extends PriceOptionDto {
  @ApiPropertyOptional()
  @JoiSchema(Joi.boolean().default(false).optional())
  updateExistingSlots: boolean;
}
