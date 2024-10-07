/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  createMap,
  forMember,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { VendorRequest } from './entities/vendor-request.entity';
import { VendorRequestDto } from './dto/vendor-request.dto';
import slugify from 'slugify';
import { ViewCompanyDto } from '../company/dto/view-company.dto';
import { Company, ReferralHistory, User } from '../entities';
import { UserInfoDto } from '../user/dto/user-info.dto';
import { ReferralView } from './entities/referral-view.entity';
import { AssetReferralRequestDto } from 'src/common/dtos/asset-referral-request.dto';
import { ReferralHistoryDto } from './dto/referral-history.dto';
import { ContactDto } from '../company/dto/contact.dto';

@Injectable()
export class VendorMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        VendorRequest,
        VendorRequestDto,
        forMember(
          (dest) => dest.email,
          mapFrom((src) => src.company?.email ?? src.email),
        ),
        forMember(
          (dest) => dest.name,
          mapFrom((src) => src.company?.displayName ?? src.name),
        ),
        forMember(
          (dest) => dest.phone,
          mapFrom((src) =>
            src.company?.contactNumber
              ? `${src.company.countryCode ?? ''}-${
                  src.company.contactNumber ?? ''
                }`
              : `${src.countryCode ?? ''}-${src.contactNumber ?? ''}`,
          ),
        ),
        forMember(
          (dest) => dest.businessIndustry,
          mapFrom(
            (src) => src.company?.businessIndustry ?? src.businessIndustry,
          ),
        ),
        forMember(
          (dest) => dest.organizationType,
          mapFrom(
            (src) => src.company?.organizationType ?? src.organizationType,
          ),
        ),
        forMember(
          (dest) => dest.company,
          mapWith(ViewCompanyDto, Company, (src) => src.company),
        ),
        forMember(
          (dest) => dest.vendor,
          mapWith(UserInfoDto, User, (src) => src.vendor),
        ),
      );

      createMap(mapper, VendorRequestDto, VendorRequest);

      createMap(
        mapper,
        ReferralView,
        AssetReferralRequestDto,
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) => `${src.firstName} ${src.lastName ?? ''}`.trim()),
        ),
      );

      createMap(
        mapper,
        ReferralHistory,
        ReferralHistoryDto,
        forMember(
          (dest) => dest.email,
          mapFrom((src) => src.createdBy.email),
        ),
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) =>
            `${src.createdBy.firstName} ${src.createdBy.lastName ?? ''}`.trim(),
          ),
        ),
      );

      createMap(
        mapper,
        UserInfoDto,
        ContactDto,
        forMember(
          (dest) => dest.name,
          mapFrom((src) => [src.firstName, src.lastName].join(' ')),
        ),
      );
    };
  }
}
