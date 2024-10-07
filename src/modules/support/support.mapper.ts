/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { createMap, forMember, mapFrom, Mapper } from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { ConciergeRequestDto } from './dto/concierge-request.dto';
import { ConciergeRequest } from './entities/concierge-request.entity';

@Injectable()
export class SupportMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(mapper, ConciergeRequestDto, ConciergeRequest);
      createMap(
        mapper,
        ConciergeRequest,
        ConciergeRequestDto,
        forMember(
          (dest) => dest.history,
          mapFrom((src) =>
            src.history?.sort(
              (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
            ),
          ),
        ),
      );
    };
  }
}
