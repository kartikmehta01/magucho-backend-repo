import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import * as Joi from 'joi';
import { AssetType } from 'src/common/types/asset.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { customArrayValidation } from 'src/common/utility';
import { ReferralSourceType } from 'src/common/types/referral-source.type';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { ReferralView } from '../entities/referral-view.entity';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ReferralRequestFilterDto extends BaseFilterDto<ReferralView> {
  @ApiProperty({ required: false, enum: ReferralRequestStatus })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(ReferralRequestStatus))
      .optional(),
  )
  requestStatus?: ReferralRequestStatus;

  @ApiProperty({ required: false, type: String })
  @JoiSchema(customArrayValidation(200).optional().allow(null, ''))
  source?: string[];
}
