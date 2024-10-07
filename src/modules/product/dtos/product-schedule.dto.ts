import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import {
  CREATE,
  JoiSchema,
  JoiSchemaCustomization,
  JoiSchemaOptions,
  UPDATE,
} from 'nestjs-joi';
import { CustomPriceDto } from 'src/common/dtos/custom-price.dto';
import { ScheduleStatus } from 'src/common/types/schedule-status';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ProductScheduleDto {
  @AutoMap()
  id: string;

  @AutoMap()
  @ApiProperty()
  @JoiSchema([CREATE], Joi.date().iso().required())
  @JoiSchema([UPDATE], Joi.date().iso().forbidden())
  date: Date;

  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(ScheduleStatus))
      .default(ScheduleStatus.AVAILABLE)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ScheduleStatus))
      .optional(),
  )
  status: string;

  @ApiProperty({ type: () => [CustomPriceDto], required: false })
  @JoiSchema([CustomPriceDto], (arraySchema) => arraySchema.optional())
  priceOptions?: CustomPriceDto[];

  @AutoMap()
  bookedQuantity: number;
}

@JoiSchemaCustomization((schema) => schema.min(1))
export class ProductScheduleDto_ {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.date().iso().required()) //TODO:Dependency error
  startDate: Date;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.date().iso().min(Joi.ref('startDate')).required())
  endDate: Date;

  // @ApiProperty({ type: () => ProductScheduleDto, isArray: true })
  // @JoiSchema(
  //   [ProductScheduleDto],
  //   (arraySchema) => arraySchema.optional(),
  // )
  days?: ProductScheduleDto[];
}
