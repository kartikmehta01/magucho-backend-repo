import {
  Mapper,
  condition,
  createMap,
  forMember,
  ignore,
  mapFrom,
  mapWith,
} from '@automapper/core';
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { Injectable } from '@nestjs/common';
import { Booking, BookingHistory, BookingTotal } from '../entities';
import {
  BookingDto,
  BookingOptionDto,
  BookingScheduleDto,
} from './dtos/booking.dto';
import { BookingSchedule } from './entities/booking-schedule.entity';
import { AssetType } from 'src/common/types/asset.type';
import { BookingOption } from './entities/booking-option.entity';
import { BookingFilterDto } from 'src/common/dtos/booking-filter.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { BookingHistoryDto } from './dtos/booking-history.dto';
import { BookingTotalDto } from './dtos/booking-total.dto';
import { AssetRefundPolicyDto } from 'src/common/dtos/asset-refund-policy.dto';
import { AssetRefundPolicy } from 'src/common/entities/asset-refund-policy.entity';

@Injectable()
export class BookingMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }
  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        BookingDto,
        Booking,
        forMember((destination) => destination.bookingNumber, ignore()),
      );
      createMap(
        mapper,
        Booking,
        BookingDto,
        forMember(
          (dest) => dest.bookingDate,
          mapFrom((src) => src.createdAt),
        ),
        forMember(
          (dest) => dest.companyName,
          mapFrom((src) => src.company?.displayName),
        ),
        forMember(
          (dest) => dest.companySlug,
          mapFrom((src) => src.company?.slug),
        ),
        forMember(
          (dest) => dest.bookingTotal,
          mapFrom((src) => src.bookingTotal),
        ),

        forMember(
          (dest) => dest.assetImage,
          mapFrom((src) =>
            src.assetType === AssetType.EXPERIENCE
              ? src.expImage
              : src.trgImage,
          ),
        ),
        forMember(
          (dest) => dest.schedule,
          mapWith(BookingScheduleDto, BookingSchedule, (src) =>
            src.assetType === AssetType.EXPERIENCE
              ? src.experienceSchedule
              : src.trainingSchedule,
          ),
        ),
        forMember(
          (dest) => dest.options,
          mapWith(BookingOptionDto, BookingOption, (src) =>
            src.assetType === AssetType.EXPERIENCE
              ? src.experienceOptions
              : src.trainingOptions,
          ),
        ),
        forMember(
          (dest) => dest.phoneNumber,
          mapFrom(
            (src) => `${src.countryCode ?? ''}-${src.contactNumber ?? ''}`,
          ),
        ),
        forMember(
          (dest) => dest.fullName,
          mapFrom((src) => [src.user?.firstName, src.user?.lastName].join(' ')),
        ),
        forMember(
          (dest) => dest.firstName,
          mapFrom((src) => src.user?.firstName),
        ),
        forMember(
          (dest) => dest.lastName,
          mapFrom((src) => src.user?.lastName),
        ),
        forMember(
          (dest) => dest.paymentMethod,
          mapFrom((src) => src.order?.paymentMethod),
        ),
        forMember(
          (dest) => dest.invoiceNumber,
          mapFrom((src) => src.invoice?.invoiceNumber),
        ),
        forMember(
          (dest) => dest.invoiceBasePath,
          mapFrom((src) => src.invoice?.basePath),
        ),
        forMember(
          (dest) => dest.invoiceFileName,
          mapFrom((src) => src.invoice?.fileName),
        ),
        forMember(
          (dest) => dest.refundPolicies,
          mapWith(
            AssetRefundPolicyDto,
            AssetRefundPolicy,
            (src) => src.refundPolicies,
          ),
        ),
        forMember(
          (dest) => dest.isGstRegisteredVendor,
          mapFrom((src) => Boolean(src.company?.gstNumber)),
        ),
        forMember(
          (dest) => dest.closureDate,
          mapFrom((src) => src.refundRequest?.closureDate),
        ),
      );

      createMap(
        mapper,
        AssetRefundPolicy,
        AssetRefundPolicyDto,
        forMember((dest) => dest.id, ignore()),
      );

      createMap(mapper, BookingSchedule, BookingScheduleDto);
      createMap(mapper, BookingOption, BookingOptionDto);
      createMap(mapper, BookingFilterDto, BaseFilterDto<Booking>);

      createMap(
        mapper,
        BookingHistory,
        BookingHistoryDto,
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
        forMember(
          (dest) => dest.bookingStatus,
          mapFrom((src) => src.status.name),
        ),
      );

      createMap(mapper, BookingTotalDto, BookingTotal);
    };
  }
}
