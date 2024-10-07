/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { createMap, forMember, mapFrom, Mapper } from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { ExperienceWaitlist, TrainingWaitlist } from '../entities';
import { ViewWaitlistDto } from './dtos/view-waitlist.dto';

@Injectable()
export class WaitlistMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      // createMap(mapper, PayoutDto, Payout);
      createMap(
        mapper,
        TrainingWaitlist,
        ViewWaitlistDto,
        forMember(
          (dest) => dest.userName,
          mapFrom((src) => [src.user?.firstName, src.user?.lastName].join(' ')),
        ),
        forMember(
          (dest) => dest.email,
          mapFrom((src) => src.user?.email),
        ),
      );

      createMap(
        mapper,
        ExperienceWaitlist,
        ViewWaitlistDto,
        forMember(
          (dest) => dest.userName,
          mapFrom((src) => [src.user?.firstName, src.user?.lastName].join(' ')),
        ),
        forMember(
          (dest) => dest.email,
          mapFrom((src) => src.user?.email),
        ),
      );
    };
  }
}
