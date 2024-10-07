import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { VALIDATIONS } from 'src/common/constants';
import { SCHEMA_VALIDATIONS as Validations } from '../../../common/constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class BankVerificationDto {
  @ApiProperty()
  @JoiSchema(
    Joi.string().trim().regex(VALIDATIONS.BANK_ACCOUNT_NUMBER.reg).required(),
  )
  accountNumber: string;

  @ApiProperty()
  @JoiSchema(Joi.string().trim().regex(VALIDATIONS.IFSC_CODE.reg).required())
  ifscCode: string;

  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(Validations.BANK_ACCOUNT.ACCOUNT_HOLDER.DTO.MAX)
      .min(Validations.BANK_ACCOUNT.ACCOUNT_HOLDER.DTO.MIN)
      .required(),
  )
  accountHolderName: string;
}
