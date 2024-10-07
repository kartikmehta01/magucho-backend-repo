import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import { AutoMap } from '@automapper/classes';
import { KycStep, KycType } from 'src/common/types/kyc.type';
import { kycIdSchema, kycStepScheme, otpSchema } from './validate-identity.dto';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class PhoneVerificationDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(KycType))
      .default(KycType.PHONE)
      .forbidden(),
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
  @JoiSchema(otpSchema)
  otp: string;
}
