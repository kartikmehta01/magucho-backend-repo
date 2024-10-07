import { BaseFilterDto } from './base-filter.dto';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { TransactionView } from 'src/modules/payout/entities/transaction-view.entity';
import { AutoMap } from '@automapper/classes';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class TransactionBaseFilterDto extends BaseFilterDto<TransactionView> {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.date().iso().optional())
  startDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.date().iso().optional())
  endDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.string().uuid().optional())
  companyId: string;
}
