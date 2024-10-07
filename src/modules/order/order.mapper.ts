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
import { CheckoutDto } from './dtos/checkout.dto';
import {
  Booking,
  BookingExperienceOption,
  BookingExperienceSchedule,
  BookingTrainingOption,
  BookingTrainingSchedule,
  Experience,
  ExperienceCustomSlot,
  ExperienceSchedule,
  OrderHistory,
  TrainingCustomSlot,
  TrainingSchedule,
} from '../entities';
import { PriceOption } from './dtos/checkAvailability.dto';
import { OrderHistoryDto } from './dtos/order-history.dto';

@Injectable()
export class OrderMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(mapper, CheckoutDto, Booking);

      createMap(
        mapper,
        ExperienceSchedule,
        BookingExperienceSchedule,
        forMember(
          (dest) => dest.startTime,
          mapFrom((src) =>
            src.slotOptions[0].isAllDay ? null : src.slotOptions[0].startTime,
          ),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) =>
            src.slotOptions[0].isAllDay ? null : src.slotOptions[0].endTime,
          ),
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
        ExperienceCustomSlot,
        BookingExperienceSchedule,
        forMember(
          (dest) => dest.startTime,
          mapFrom((src) => (src.isAllDay ? null : src.startTime)),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) => (src.isAllDay ? null : src.endTime)),
        ),
        forMember((dest) => dest.id, ignore()),
        forMember(
          (dest) => dest.scheduleId,
          mapFrom((src) => src.scheduleId),
        ),
        forMember(
          (dest) => dest.slotId,
          mapFrom((src) => src.id),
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
          mapFrom((src) =>
            src.slotOptions[0].isAllDay ? null : src.slotOptions[0].startTime,
          ),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) =>
            src.slotOptions[0].isAllDay ? null : src.slotOptions[0].endTime,
          ),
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
        TrainingCustomSlot,
        BookingTrainingSchedule,
        forMember(
          (dest) => dest.startTime,
          mapFrom((src) => (src.isAllDay ? null : src.startTime)),
        ),
        forMember(
          (dest) => dest.endTime,
          mapFrom((src) => (src.isAllDay ? null : src.endTime)),
        ),
        forMember((dest) => dest.id, ignore()),
        forMember(
          (dest) => dest.scheduleId,
          mapFrom((src) => src.scheduleId),
        ),
        forMember(
          (dest) => dest.slotId,
          mapFrom((src) => src.id),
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

      createMap(
        mapper,
        OrderHistory,
        OrderHistoryDto,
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
    };
  }
}
