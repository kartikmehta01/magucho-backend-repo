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
import { SCHEMA_VALIDATIONS } from '../constants';
import {
  ALLOWED_REFUND_REQUEST_STATUS,
  RefundRequestStatus,
} from 'src/common/types/refund-request-status';
import { RefundRequestHistory } from '../entities/refund-request-history.entity';
import { AssetType } from 'src/common/types/asset.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class RefundRequestDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .trim()
      .allow(null)
      .min(SCHEMA_VALIDATIONS.REFUND_REQUEST.MESSAGE.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.REFUND_REQUEST.MESSAGE.DTO.MAX)
      .required(),
  )
  message: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string().default(RefundRequestStatus.ISSUE_RAISED).forbidden(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(ALLOWED_REFUND_REQUEST_STATUS))
      .required(),
  )
  status: RefundRequestStatus;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [UPDATE],
    Joi.number()
      .integer()
      // .precision(2)
      .min(SCHEMA_VALIDATIONS.REFUND_REQUEST.PERCENTAGE_APPROVED.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.REFUND_REQUEST.PERCENTAGE_APPROVED.DTO.MAX)
      .when('status', [
        {
          is: Joi.valid(RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND),
          then: Joi.required(),
        },
        {
          is: Joi.valid(RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND),
          then: Joi.required(),
          otherwise: Joi.forbidden(),
        },
      ]),
  )
  percentageApproved: number;

  @AutoMap()
  id: string;

  @AutoMap()
  requestNumber: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  updatedAt: Date;

  @AutoMap()
  bookingId: string;

  @AutoMap()
  bookingNumber: string;

  @AutoMap()
  assetName: string;

  @AutoMap()
  assetType: AssetType;

  @AutoMap()
  userName: string;

  // @AutoMap()
  // daysAfter: number;

  @AutoMap()
  isAdminApproved: boolean;

  @AutoMap()
  isVendorApproved: boolean;

  @AutoMap()
  amountRefunded: number;

  @AutoMap()
  history: RefundRequestHistory[];

  @AutoMap()
  bookingAmount: number;

  // @AutoMap()
  // startedOn: Date;

  // @AutoMap()
  // completedOn: Date;

  @AutoMap()
  lastMessage: string;
}
