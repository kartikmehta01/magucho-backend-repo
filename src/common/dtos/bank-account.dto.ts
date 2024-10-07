import { ApiPropertyOptional } from '@nestjs/swagger';
import { CREATE, JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import * as Joi from 'joi';
import {
  VALIDATIONS,
  SCHEMA_VALIDATIONS as Validations,
} from '../../common/constants';
import { BankAccountType } from 'src/common/types/bank-account-type';
import { AutoMap } from '@automapper/classes';

@JoiSchemaOptions({ allowUnknown: false })
export class BankAccountDto {
  @AutoMap()
  id: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.string().trim().regex(VALIDATIONS.BANK_ACCOUNT_NUMBER.reg).required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string().trim().regex(VALIDATIONS.BANK_ACCOUNT_NUMBER.reg).optional(),
  )
  @AutoMap()
  accountNumber: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.BANK_ACCOUNT.BANK_NAME.DTO.MIN)
      .max(Validations.BANK_ACCOUNT.BANK_NAME.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.BANK_ACCOUNT.BANK_NAME.DTO.MIN)
      .max(Validations.BANK_ACCOUNT.BANK_NAME.DTO.MAX)
      .optional(),
  )
  @AutoMap()
  bankName: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.string().trim().regex(VALIDATIONS.IFSC_CODE.reg).required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string().trim().regex(VALIDATIONS.IFSC_CODE.reg).optional(),
  )
  @AutoMap()
  ifscCode: string;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.BANK_ACCOUNT.ACCOUNT_HOLDER.DTO.MIN)
      .max(Validations.BANK_ACCOUNT.ACCOUNT_HOLDER.DTO.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.BANK_ACCOUNT.ACCOUNT_HOLDER.DTO.MIN)
      .max(Validations.BANK_ACCOUNT.ACCOUNT_HOLDER.DTO.MAX)
      .optional(),
  )
  @AutoMap()
  accountHolder: string;

  @AutoMap()
  @ApiPropertyOptional({ type: 'string', enum: BankAccountType })
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .valid(...Object.values(BankAccountType))
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .valid(...Object.values(BankAccountType))
      .optional(),
  )
  @AutoMap()
  accountType: BankAccountType;

  @AutoMap()
  @ApiPropertyOptional()
  @JoiSchema([CREATE], Joi.boolean().optional().default(false))
  @JoiSchema([UPDATE], Joi.boolean().optional())
  @AutoMap()
  isPrimary: boolean;
}
