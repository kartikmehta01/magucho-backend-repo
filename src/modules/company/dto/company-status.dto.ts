import { ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { UpdateAssetStatusDto } from 'src/common/dtos/update-asset-status.dto';
export class CompanyStatusDto extends UpdateAssetStatusDto {
  @ApiPropertyOptional()
  @JoiSchema(Joi.boolean().optional().default(false))
  hasExistingBookingsCheck: boolean;

  bookingsCount: number;
}
