import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import {
  KycStep,
  KycType,
  KycVerificationType,
  VerificationStatus,
} from 'src/common/types/kyc.type';
import { kycIdSchema } from './validate-identity.dto';
import { AddressDto } from 'src/common/dtos/address.dto';

export class VerificationItemDto {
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
  @JoiSchema(kycIdSchema)
  idNumber: string;

  validates: KycVerificationType;
}

export class CompanyVerificationDto extends VerificationItemDto {
  @AutoMap()
  id: string;

  @AutoMap()
  companyId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(KycStep))
      .required(),
  )
  kycStep: KycStep;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.number().min(0).optional())
  count: number;

  @ApiPropertyOptional({ type: AddressDto, required: true })
  @AutoMap(() => AddressDto)
  @JoiSchema(AddressDto, (schema) =>
    schema.when('kycType', {
      is: Joi.valid(KycType.PAN),
      then: Joi.forbidden(),
      otherwise: Joi.required(),
    }),
  )
  address: AddressDto;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.object().optional())
  metaData: any;

  @AutoMap()
  verificationStatus: VerificationStatus;
}

export class UserVerificationDto extends VerificationItemDto {
  @AutoMap()
  id: string;

  @AutoMap()
  userId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(KycStep))
      .required(),
  )
  verificationStep: KycStep;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.number().min(0).optional())
  count: number;

  @ApiPropertyOptional()
  @AutoMap()
  @JoiSchema(Joi.object().optional())
  metaData: any;

  @AutoMap()
  verificationStatus: VerificationStatus;
}

// export class UserValidationListDto {
//   @AutoMap()
//   isKycVerified: boolean;

//   @AutoMap()
//   itemsToVerifyUser: ListItem<KycType>[];
// }
