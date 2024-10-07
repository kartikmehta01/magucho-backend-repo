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
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';
import {
  ALLOWED_REFUND_REQUEST_STATUS,
  RefundRequestStatus,
} from 'src/common/types/refund-request-status';
import { AssetType } from 'src/common/types/asset.type';
import { VALIDATIONS } from 'src/common/constants';
import { PayoutStatusType } from 'src/common/types/payout-status.type';
import { PaymentType } from 'src/common/types/payment.type';
import { TransactionDto } from './transaction.dto';
import { BankAccountType } from 'src/common/types/bank-account-type';

@JoiSchemaOptions({
  allowUnknown: false,
})
@JoiSchemaCustomization((schema) => schema.min(1))
export class PayoutDto {
  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.array().items(Joi.string().uuid()).required())
  @JoiSchema([UPDATE], Joi.array().items(Joi.string().uuid()).forbidden())
  bookingIds?: string[];

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema([CREATE], Joi.array().items(Joi.string().uuid()).required())
  @JoiSchema([UPDATE], Joi.array().items(Joi.string().uuid()).forbidden())
  refundIds?: string[];

  @ApiProperty()
  @AutoMap()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  @JoiSchema([UPDATE], Joi.string().uuid().forbidden())
  companyId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  @JoiSchema([UPDATE], Joi.string().uuid().forbidden())
  companyBankAccountId: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.string().trim().regex(VALIDATIONS.BANK_ACCOUNT_NUMBER.reg).required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string().trim().regex(VALIDATIONS.BANK_ACCOUNT_NUMBER.reg).forbidden(),
  )
  @AutoMap()
  accountNumber: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.string().trim().regex(VALIDATIONS.IFSC_CODE.reg).required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string().trim().regex(VALIDATIONS.IFSC_CODE.reg).forbidden(),
  )
  @AutoMap()
  ifscCode: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(PayoutStatusType))
      .default(PayoutStatusType.DRAFT)
      .forbidden(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(PayoutStatusType))
      .required(),
  )
  status: PayoutStatusType;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema([CREATE], Joi.string().trim().forbidden())
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .min(SCHEMA_VALIDATIONS.PAYOUT.PAYMENT_REMARKS.DTO.MIN)
      .max(SCHEMA_VALIDATIONS.PAYOUT.PAYMENT_REMARKS.DTO.MAX)
      .trim()
      .required(),
  )
  paymentRemarks: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .valid(...Object.values(PaymentType))
      .forbidden(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .valid(...Object.values(PaymentType))
      .required(),
  )
  paymentMode: PaymentType;

  @AutoMap()
  id: string;

  @AutoMap()
  payoutNumber: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  updatedAt: Date;

  @AutoMap()
  totalAmount: number;

  @AutoMap()
  tds: number;

  @AutoMap()
  companyName: string;

  @AutoMap()
  transactions: TransactionDto[];

  @AutoMap()
  bankName: string;

  @AutoMap()
  accountHolder: string;

  @AutoMap()
  accountType: BankAccountType;

  @AutoMap()
  isPrimary: boolean;

  @AutoMap()
  invoiceNumber: string;

  @AutoMap()
  invoiceBasePath: string;

  @AutoMap()
  invoiceFileName: string;
}
