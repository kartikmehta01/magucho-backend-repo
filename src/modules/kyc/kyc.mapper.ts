/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { createMap, forMember, mapFrom, Mapper } from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { AddressDto } from 'src/common/dtos/address.dto';
import { SplitAddress } from './dto/cin-company-details-response.dto';
import { CompanyVerification } from '../company/entities/company-verification.entity';
import {
  CompanyVerificationDto,
  UserVerificationDto,
  VerificationItemDto,
} from './dto/verification.dto';
import { BankVerification, UserVerification } from '../entities';
import { KycType, KycVerificationType } from 'src/common/types/kyc.type';
import { AadharSubmitOtpResponseDto } from '../signzy-app/dto/aadhar-submit-otp-response.dto';
import { BankVerificationResponse } from '../signzy-app/dto/bank-verification-response.dto';
import { replaceEmtpyStringWithNull } from 'src/common/helpers/string.helper';

@Injectable()
export class KycMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        AadharSubmitOtpResponseDto,
        AddressDto,
        forMember(
          (dest) => dest.name,
          mapFrom((src) => 'Aadhar Verified Address'),
        ),
        forMember(
          (dest) => dest.city,
          mapFrom((src) => src.address.dist),
        ),
        forMember(
          (dest) => dest.country,
          mapFrom((src) => src.address.country),
        ),
        forMember(
          (dest) => dest.postalCode,
          mapFrom((src) => src.zip),
        ),
        forMember(
          (dest) => dest.state,
          mapFrom((src) => src.address.state),
        ),
        forMember(
          (dest) => dest.streetAddress,
          mapFrom((src) =>
            [
              src.address.house?.trim(),
              src.address.street?.trim(),
              src.address.landmark?.trim(),
              src.address.loc?.trim(),
              src.address.vtc?.trim() ?? src.address.subdist?.trim(),
              src.address.po?.trim(),
            ]
              .filter(Boolean)
              .join(', '),
          ),
        ),
      );

      createMap(
        mapper,
        SplitAddress,
        AddressDto,
        forMember(
          (dest) => dest.city,
          mapFrom((src) =>
            src.city.length > 0 ? src.city[0] : 'Not Available',
          ),
        ),
        forMember(
          (dest) => dest.country,
          mapFrom((src) =>
            src.country.length > 2 ? src.country[2] : 'Not Available',
          ),
        ),
        forMember(
          (dest) => dest.postalCode,
          mapFrom((src) => src.pincode),
        ),
        forMember(
          (dest) => dest.state,
          mapFrom((src) => src.state[0][0]),
        ),
        forMember(
          (dest) => dest.streetAddress,
          mapFrom((src) => src.addressLine),
        ),
      );

      createMap(
        mapper,
        CompanyVerification,
        CompanyVerificationDto,
        forMember(
          (dest) => dest.kycType,
          mapFrom((src) => src.verificationType),
        ),
        forMember(
          (dest) => dest.kycStep,
          mapFrom((src) => src.verificationStep),
        ),
      );

      createMap(
        mapper,
        UserVerification,
        VerificationItemDto,
        forMember(
          (dest) => dest.validates,
          mapFrom((src) => {
            if (src.verificationType === KycType.PAN)
              return KycVerificationType.IDENTITY;
            else return KycVerificationType.ADDRESS;
          }),
        ),
        forMember(
          (dest) => dest.kycType,
          mapFrom((src) => src.verificationType),
        ),
      );

      createMap(
        mapper,
        CompanyVerification,
        VerificationItemDto,
        forMember(
          (dest) => dest.validates,
          mapFrom((src) => {
            if (src.verificationType === KycType.PAN)
              return KycVerificationType.IDENTITY;
            else return KycVerificationType.ADDRESS;
          }),
        ),
        forMember(
          (dest) => dest.kycType,
          mapFrom((src) => src.verificationType),
        ),
      );

      createMap(
        mapper,
        CompanyVerificationDto,
        CompanyVerification,
        forMember(
          (dest) => dest.verificationType,
          mapFrom((src) => src.kycType),
        ),
        forMember(
          (dest) => dest.verificationStep,
          mapFrom((src) => src.kycStep),
        ),
      );

      createMap(
        mapper,
        UserVerification,
        UserVerificationDto,
        forMember(
          (dest) => dest.kycType,
          mapFrom((src) => src.verificationType),
        ),
      );
      createMap(
        mapper,
        BankVerificationResponse,
        BankVerification,
        forMember(
          (dest) => dest.accountHolderName,
          mapFrom((src) => src.bankTransfer?.beneName),
        ),
        forMember(
          (dest) => dest.ifscCode,
          mapFrom((src) => src.bankTransfer?.beneIFSC),
        ),
      );
    };
  }
}
