import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { AutoMap } from '@automapper/classes';
import { KycType, KycStep } from 'src/common/types/kyc.type';
import { VALIDATIONS } from 'src/common/constants';
import { AddressDto } from 'src/common/dtos/address.dto';

export const kycStepScheme = Joi.string().when('kycType', [
  {
    is: Joi.valid(KycType.PAN, KycType.GST), // KycType.CIN,
    then: Joi.string().valid(KycStep.VALIDATE).required(),
  },
  {
    is: Joi.valid(KycType.AADHAAR, KycType.PHONE),
    then: Joi.string().valid(KycStep.GENERATE_OTP, KycStep.VALIDATE).required(),
  },
]);

export const kycIdSchema = Joi.string().when('kycType', [
  {
    is: KycType.PAN,
    then: Joi.string().when('kycStep', {
      is: KycStep.VALIDATE,
      then: Joi.string().trim().regex(VALIDATIONS.PAN.reg).required().messages({
        required: 'PAN number is required',
        'string.pattern.base': 'PAN number is invalid',
      }),
      otherwise: Joi.string().forbidden(),
    }),
  },
  // {
  //   is: KycType.CIN,
  //   then: Joi.string().when('kycStep', {
  //     is: KycStep.VALIDATE,
  //     then: Joi.string().trim().regex(VALIDATIONS.CIN.reg).required(),
  //     otherwise: Joi.string().forbidden(),
  //   }),
  // },
  {
    is: KycType.GST,
    then: Joi.string().when('kycStep', {
      is: KycStep.VALIDATE,
      then: Joi.string().trim().regex(VALIDATIONS.GST.reg).required(),
      otherwise: Joi.string().forbidden(),
    }),
  },
  {
    is: KycType.AADHAAR,
    then: Joi.string().when('kycStep', {
      is: KycStep.GENERATE_OTP,
      then: Joi.string().trim().regex(VALIDATIONS.AADHAAR.reg).required(),
      otherwise: Joi.string().optional(),
    }),
  },
  {
    is: KycType.PHONE,
    then: Joi.string().when('kycStep', {
      is: Joi.valid(KycStep.GENERATE_OTP, KycStep.VALIDATE),
      then: Joi.string().trim().regex(VALIDATIONS.PHONE.reg).required(),
      otherwise: Joi.string().forbidden(),
    }),
  },
]);

export const otpSchema = Joi.string().when('kycStep', {
  is: KycStep.VALIDATE,
  then: Joi.string().when('kycType', {
    is: Joi.valid(KycType.AADHAAR, KycType.PHONE),
    then: Joi.string().required(),
    otherwise: Joi.string().forbidden(),
  }),
  otherwise: Joi.string().forbidden(),
});

export const kycClientIdSchema = Joi.string().when('kycType', [
  {
    is: Joi.valid(KycType.PAN, KycType.GST), //KycType.CIN,
    then: Joi.string().forbidden(),
  },
  {
    is: Joi.valid(KycType.AADHAAR),
    then: Joi.string().when('kycStep', [
      {
        is: Joi.valid(KycStep.VALIDATE),
        then: Joi.string().required(),
        otherwise: Joi.string().forbidden(),
      },
    ]),
  },
]);

@JoiSchemaOptions({
  allowUnknown: false,
})
export class ValidateIdentityDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(KycType))
      .required(),
  )
  kycType: KycType;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(kycStepScheme)
  kycStep: KycStep;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(kycIdSchema)
  idNumber: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(kycClientIdSchema)
  clientId: string;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(otpSchema)
  otp: string;

  companyId: string;
  userId: string;
}
