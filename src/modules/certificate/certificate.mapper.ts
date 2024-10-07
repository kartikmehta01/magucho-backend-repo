/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { createMap, forMember, mapFrom, Mapper } from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { Certificate } from '../entities';
import { CertificateDto } from './dtos/certificate.dto';

@Injectable()
export class CertificateMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        Certificate,
        CertificateDto,
        forMember(
          (dest) => dest.bookingNumber,
          mapFrom((src) => src.booking?.bookingNumber),
        ),
      );
    };
  }
}
