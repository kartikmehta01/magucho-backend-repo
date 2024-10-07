/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  condition,
  createMap,
  forMember,
  fromValue,
  ignore,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { RefundRequestDto } from './dtos/refund-request.dto';
import { Refund, RefundHistory, RefundRequest } from '../entities';
import { RefundDto } from './dtos/refund.dto';
import { RefundType } from 'src/common/types/refund.type';
import { RefundStatusType } from 'src/common/types/refund-status.type';
import { RefundError } from '../razorpay/dto/rp-refund-error-response.dto';

@Injectable()
export class RefundMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(mapper, RefundRequestDto, RefundRequest);
      createMap(
        mapper,
        RefundRequest,
        RefundRequestDto,
        forMember(
          (dest) => dest.history,
          mapFrom((src) => src.history),
        ),
        forMember(
          (dest) => dest.bookingAmount,
          mapFrom((src) => src.booking?.total),
        ),
        forMember(
          (dest) => dest.bookingNumber,
          mapFrom((src) => src.booking?.bookingNumber),
        ),
        forMember(
          (dest) => dest.assetName,
          mapFrom((src) => src.booking?.assetName),
        ),
        forMember(
          (dest) => dest.assetType,
          mapFrom((src) => src.booking?.assetType),
        ),
        forMember(
          (dest) => dest.userName,
          mapFrom((src) =>
            [src.booking?.user?.firstName, src.booking?.user?.lastName].join(
              ' ',
            ),
          ),
        ),
        forMember(
          (dest) => dest.lastMessage,
          mapFrom((src) => src.history?.[0]?.message),
        ),
      );

      createMap(
        mapper,
        Refund,
        RefundDto,
        forMember(
          (dest) => dest.bookingNumber,
          mapFrom((src) => src.booking.bookingNumber),
        ),
        forMember(
          (dest) => dest.userId,
          mapFrom((src) => src.booking.userId),
        ),
        forMember(
          (dest) => dest.assetName,
          mapFrom((src) => src.booking.assetName),
        ),
        forMember(
          (dest) => dest.bookingTotal,
          mapFrom((src) => src.booking.total),
        ),
        forMember(
          (dest) => dest.amountRefunded,
          mapFrom((src) => src.refundAmount),
        ),
        forMember(
          (dest) => dest.assetId,
          mapFrom((src) => src.booking.assetId),
        ),
        forMember(
          (dest) => dest.refundType,
          mapFrom((src) =>
            src.isAutoApproved
              ? RefundType.CANCELLATION
              : RefundType.DISPUTE_RESOLUTION,
          ),
        ),
        forMember(
          (dest) => dest.userName,
          mapFrom((src) =>
            [src.booking.user.firstName, src.booking.user.lastName].join(' '),
          ),
        ),
        forMember(
          (dest) => dest.error,
          mapFrom((src) => {
            let history = src.history
              ?.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
              .filter((history) => history.status === RefundStatusType.FAILED)
              .pop();
            if (!history) return null;
            return {
              description:
                (history.metaData as { error: RefundError }).error
                  .description ?? 'Unknown Error',
              // (history.metaData.error as RPRefundErrorResponseDto).error
              // .description ?? 'Unknown Error',
            };
          }),
        ),
      );
    };
  }
}
