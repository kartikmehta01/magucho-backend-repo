/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  createMap,
  forMember,
  fromValue,
  ignore,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { WebsiteSearchView } from './entities/website-search-view.entity';
import { WebsiteSearchDto } from './dtos/website-search.dto';
import { CheckoutDto } from './dtos/checkout.dto';
import {
  Booking,
  BookingExperienceOption,
  BookingExperienceSchedule,
  BookingTrainingOption,
  BookingTrainingSchedule,
  Experience,
  ExperienceSchedule,
  TrainingSchedule,
} from '../entities';
import { PriceOption } from './dtos/checkAvailability.dto';

@Injectable()
export class HomeMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        WebsiteSearchView,
        WebsiteSearchDto,
        forMember(
          (dest) => dest.tags,
          mapFrom((src) => src.tags),
        ),
      );

      createMap(mapper, CheckoutDto, Booking);

      createMap(
        mapper,
        ExperienceSchedule,
        BookingExperienceSchedule,
        forMember(
          (dest) => dest.startTime,
          mapFrom((src) => src.slotOptions[0].startTime),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) => src.slotOptions[0].endTime),
        ),
        forMember((dest) => dest.id, ignore()),
        forMember(
          (dest) => dest.scheduleId,
          mapFrom((src) => src.id),
        ),
        forMember(
          (dest) => dest.slotId,
          mapFrom((src) => src.slotOptions[0].id),
        ),
      );

      createMap(
        mapper,
        PriceOption,
        BookingExperienceOption,
        forMember(
          (dest) => dest.price,
          mapFrom((src) => src.customPrice ?? src.price),
        ),
      );

      createMap(
        mapper,
        TrainingSchedule,
        BookingTrainingSchedule,
        forMember(
          (dest) => dest.startTime,
          mapFrom((src) => src.slotOptions[0].startTime),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) => src.slotOptions[0].endTime),
        ),
        forMember((dest) => dest.id, ignore()),
        forMember(
          (dest) => dest.scheduleId,
          mapFrom((src) => src.id),
        ),
        forMember(
          (dest) => dest.slotId,
          mapFrom((src) => src.slotOptions[0].id),
        ),
      );

      createMap(
        mapper,
        PriceOption,
        BookingTrainingOption,
        forMember(
          (dest) => dest.price,
          mapFrom((src) => src.customPrice ?? src.price),
        ),
      );
    };
  }
}
