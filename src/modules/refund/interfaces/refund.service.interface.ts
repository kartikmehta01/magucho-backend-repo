import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Booking, RefundRequest } from 'src/modules/entities';
import { RefundRequestDto } from '../dtos/refund-request.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { CancellationQuoteDto } from 'src/modules/booking/dtos/cancellation-quote.dto';
import { RefundDto } from '../dtos/refund.dto';
import { RPRefundErrorResponseDto } from 'src/modules/razorpay/dto/rp-refund-error-response.dto';
import { RefundType } from 'src/common/types/refund.type';

export interface RefundServiceInterface {
  getAllRefunds(
    filter: BaseFilterDto<RefundDto>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<RefundDto>>;

  getNetRefundGivenForBooking(bookingId: string): Promise<{
    netRefundAmount: number;
    netRefundPercentage: number;
  }>;

  retryRefund(
    refundId: string,
    user: AuthPayload,
  ): Promise<RPRefundErrorResponseDto>;

  createRefundForBooking(
    booking: Booking,
    quote: CancellationQuoteDto,
    pgPaymentId: string,
    refundReason: RefundType,
    user: AuthPayload,
    vendorEmail: string,
    isAutoApproved: boolean,
    refundRequestId?: string,
  ): Promise<any>;

  addRefundRequest(
    bookingId: string,
    refundRequestDto: RefundRequestDto,
    user: AuthPayload,
  ): Promise<any>;

  updateRequestStatus(
    requestId: string,
    updateRequestStatusDto: RefundRequestDto,
    updatedByUser: AuthPayload,
  ): Promise<string>;

  findRefundRequests(
    filter: BaseFilterDto<RefundRequest>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<RefundRequestDto>>;

  getRefundRequestOfBooking(bookingId: string): Promise<RefundRequestDto>;

  getRefundRequestDetails(
    id: string,
    bookingId: string,
    user: AuthPayload,
  ): Promise<RefundRequestDto>;

  validateAndUpdateRefund(data: any, signature: string);
}
