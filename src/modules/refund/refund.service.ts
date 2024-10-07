import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  forwardRef,
} from '@nestjs/common';
import { RefundServiceInterface } from './interfaces/refund.service.interface';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import {
  Booking,
  BookingHistory,
  Refund,
  RefundHistory,
  RefundRequest,
  RefundRequestHistory,
} from '../entities';
import { BookingRepository } from 'src/repositories/booking.repository';
import { AssetType } from 'src/common/types/asset.type';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import {
  BookingStatusType,
  isBookingStatusAllowedForUpdate,
} from 'src/common/types/booking-status.type';
import { RazorpayService } from '../razorpay/razorpay.service';
import { RefundRepository } from 'src/repositories/refund.repository';
import { RefundStatusType } from 'src/common/types/refund-status.type';
import { RefundRequestDto } from './dtos/refund-request.dto';
import { BookingSchedule } from '../booking/entities/booking-schedule.entity';
import { BookingTrainingScheduleRepository } from 'src/repositories/booking-training-schedule.repository';
import { BookingExperienceScheduleRepository } from 'src/repositories/booking-experience-schedule.repository';
import {
  getNow,
  millisecondsToTime,
  timeToMilliseconds,
} from 'src/common/helpers/date-time.helper';
import { RefundRequestRepository } from 'src/repositories/refund-request.repository';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Role } from 'src/common/types/role';
import {
  RefundRequestStatus,
  isRefundRequestStatusAllowedForRole,
  isRefundRequestStatusAllowedForUpdate,
} from 'src/common/types/refund-request-status';
import { MESSAGE, PAGINATION, SCHEMA_VALIDATIONS } from 'src/common/constants';
import { BookingHistoryRepository } from 'src/repositories/booking-history.repository';
import { BookingServiceInterface } from '../booking/interfaces/booking.service.interface';
import { UserService } from '../user/users.service';
import { EmailHelper } from 'src/mails/email.helper';
import { PaymentStatusType } from 'src/common/types/payment-status.type';
import { CancellationQuoteDto } from '../booking/dtos/cancellation-quote.dto';
import { RefundDto } from './dtos/refund.dto';
import { RefundType } from 'src/common/types/refund.type';
import {
  RPRefundErrorResponseDto,
  RefundError,
} from '../razorpay/dto/rp-refund-error-response.dto';
import { Refunds } from 'razorpay/dist/types/refunds';
import { MAIL_CONFIG } from 'src/config/app/application.config';
import { RefundRequestHistoryRepository } from 'src/repositories/refund-request-history.repository';
import { RazorPayResponseDto } from '../razorpay/dto/razor-pay-response.dto';
import {
  RPSuccessOrderPayload,
  RefundEntity,
} from '../razorpay/dto/rp-success-order-response.dto';
import * as moment from 'moment-timezone';
import { MESSAGES, MESSAGE_MAP } from './constants';
import { RefundResultDto } from './dtos/refund-result.dto';
import { getfilterBookingCondition } from 'src/common/helpers/string.helper';
import { RefundTotal } from './entities/refund-total.entity';
import { BookingTotalType } from 'src/common/types/booking-total.type';
import { percentageToRate } from 'src/common/helpers/number.helper';
import { AppConfigService } from 'src/config/app/config.service';

@Injectable()
export class RefundService implements RefundServiceInterface {
  constructor(
    @Inject(forwardRef(() => 'BookingServiceInterface'))
    private readonly bookingService: BookingServiceInterface,
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    private readonly razorpayService: RazorpayService,
    private readonly refundRepository: RefundRepository,
    private readonly refundRequestRepository: RefundRequestRepository,
    private readonly refundRequestHistoryRepository: RefundRequestHistoryRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly bookingHistoryRepository: BookingHistoryRepository,
    private readonly bookingTrainingScheduleRepository: BookingTrainingScheduleRepository,
    private readonly bookingExperienceScheduleRepository: BookingExperienceScheduleRepository,
    private readonly appConfigService: AppConfigService,
    @InjectMapper() private readonly refundMapper: Mapper,
  ) {}

  async getAllRefunds(
    filter: BaseFilterDto<RefundDto>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<RefundDto>> {
    const baseFilter = new BaseFilterDto<Refund>();
    baseFilter.page = filter.page;
    baseFilter.limit = filter.limit;
    baseFilter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];
    baseFilter.where = filter.where;

    baseFilter.relations = {
      booking: [
        'id',
        'bookingNumber',
        'assetId',
        'companyId',
        'assetName',
        'assetType',
        'userId',
        'total',
      ],
      history: ['id', 'status', 'metaData', 'createdAt'],
    };

    if (user.active_role === Role.VENDOR) {
      baseFilter.where['booking.companyId'] = user.active_companyId;
    }

    if (filter.where.bookingNumber) {
      baseFilter.where['booking.bookingNumber'] = filter.where.bookingNumber;
      delete baseFilter.where['bookingNumber'];
    }
    if (filter.where.assetName) {
      baseFilter.where['booking.assetName'] = filter.where.assetName;
      delete baseFilter.where['assetName'];
    }
    if (filter.where.refundType) {
      baseFilter.where.isAutoApproved =
        filter.where.refundType === RefundType.CANCELLATION;
      delete baseFilter.where['refundType'];
    }
    if (filter.where.assetId) {
      baseFilter.where['booking.assetId'] = filter.where.assetId;
      delete baseFilter.where['assetId'];
    }
    let userName;
    if (filter.where['userName']) {
      userName = filter.where['userName'];
      delete filter.where['userName'];
    }

    const builder = this.refundRepository.advanceFilterBuilder(baseFilter);
    builder
      .leftJoin('booking.user', 'user', 'user.id = booking.userId')
      .addSelect(['user.firstName', 'user.lastName']);

    if (userName) {
      builder.andWhere(
        `CONCAT_WS(' ', user.firstName, user.lastName) ILIKE :username`,
        { username: `%${userName.replace('$like', '')}%` },
      );
    }

    const totalCount = await builder.getCount();
    const refunds = await builder.getMany();
    const mappedRefunds = (
      await this.refundMapper.mapArrayAsync(refunds, Refund, RefundDto)
    ).map((refund) => {
      return {
        ...refund,
        error:
          user.active_role === Role.ADMIN
            ? refund.error
            : {
                description: MESSAGES.REFUND_FAILED,
              },
      };
    });
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: mappedRefunds,
    };
  }

  async getNetRefundGivenForBooking(bookingId: string): Promise<{
    netRefundAmount: number;
    netRefundPercentage: number;
  }> {
    const refunds = await this.refundRepository.findAll({
      where: { bookingId: bookingId, status: RefundStatusType.PROCESSED },
      select: { refundAmount: true, refundPercentage: true },
    });

    return refunds.reduce(
      (acc, refund) => {
        acc.netRefundAmount += refund.refundAmount;
        acc.netRefundPercentage += refund.refundPercentage;
        return acc;
      },
      { netRefundAmount: 0, netRefundPercentage: 0 },
    );
  }

  // *************** REFUND REQUESTS ****************

  async addRefundRequest(
    bookingIdOrNumber: string,
    requestData: RefundRequestDto,
    user: AuthPayload,
  ) {
    // get booking
    const booking = await this.bookingRepository.findOneOrThrowError({
      where: getfilterBookingCondition(bookingIdOrNumber),
      select: {
        id: true,
        bookingNumber: true,
        status: true,
        userId: true,
        total: true,
        assetName: true,
        assetType: true,
        companyId: true,
        invoiceDate: true,
        email: true,
      },
    });

    // check validations
    // TODO: should we allow refund request for CANCELLED bookings?
    //       or allow status mapping from CANCELLED to COMPLETED
    if (
      ![BookingStatusType.COMPLETED, BookingStatusType.NO_SHOW].includes(
        booking.status,
      )
    ) {
      throw new BadRequestException(`Refund Request not allowed.`);
    }

    let assetSchedule: BookingSchedule;
    switch (booking.assetType) {
      case AssetType.TRAINING:
        assetSchedule = await this.bookingTrainingScheduleRepository.findOne({
          where: { bookingId: booking.id },
          select: { startDate: true, endDate: true },
        });
        break;
      case AssetType.EXPERIENCE:
        assetSchedule = await this.bookingExperienceScheduleRepository.findOne({
          where: { bookingId: booking.id },
          select: { startDate: true, endDate: true },
        });
        break;
    }

    // check days after completion
    const currentTime = moment().valueOf();
    const endTime = moment(assetSchedule.endDate).valueOf();
    const invoiceDate = moment(booking.invoiceDate).valueOf();
    const daysAfter = millisecondsToTime(currentTime - endTime, 'd');
    if (
      // daysAfter < 0 || TODO: condition removed
      currentTime > invoiceDate
    ) {
      throw new BadRequestException(
        `Issue can only be raised within ${SCHEMA_VALIDATIONS.INVOICE_DURATION.value} day(s) after the booking's end date`, //TODO: Fix message and add to constants
      );
    }

    // create refund request
    const refundRequest = this.refundMapper.map(
      requestData,
      RefundRequestDto,
      RefundRequest,
    );

    refundRequest.bookingId = booking.id;
    refundRequest.requestNumber = `RR-${currentTime}`;
    refundRequest.createdById = user.id;
    refundRequest.daysAfter = Math.floor(daysAfter);

    // create refund request history
    const history = new RefundRequestHistory();
    history.createdById = user.id;
    history.createdByRole = user.active_role;
    history.message = requestData.message;
    history.status = requestData.status;

    refundRequest.history = [history];

    const refundResult = await this.refundRequestRepository.save(refundRequest);

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      booking.companyId,
    );

    EmailHelper.getInstance().sendIssueRaiseMail(
      RefundRequestStatus.ISSUE_RAISED,
      refundRequest,
      booking.bookingNumber,
      booking.assetType,
      refundRequest.createdAt,
      [vendorEmail],
      user.email,
      booking.assetName,
      Role.VENDOR,
    );

    // Send email to user
    EmailHelper.getInstance().sendIssueRaiseMail(
      RefundRequestStatus.ISSUE_RAISED,
      refundRequest,
      booking.bookingNumber,
      booking.assetType,
      refundRequest.createdAt,
      [user.email, booking.email],
      user.email,
      booking.assetName,
      Role.CUSTOMER,
    );

    return refundResult;
  }

  async updateRequestStatus(
    requestId: string,
    updateRecord: RefundRequestDto,
    user: AuthPayload,
  ): Promise<string> {
    if (
      !isRefundRequestStatusAllowedForRole(
        user.active_role,
        updateRecord.status,
      )
    ) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const request = await this.refundRequestRepository.findOneOrThrowError({
      where: { id: requestId },
      lock: { mode: 'pessimistic_write' },
    });

    const booking = await this.bookingRepository.findOne({
      where: { id: request.bookingId },
      select: {
        id: true,
        total: true,
        bookingNumber: true,
        assetType: true,
        assetName: true,
        email: true,
        companyId: true,
        user: { email: true },
      },
      relations: { user: true, bookingTotal: true },
    });

    request.booking = booking;

    if (
      !isRefundRequestStatusAllowedForUpdate(
        request.status,
        updateRecord.status,
      )
    ) {
      throw new BadRequestException(
        `Update to ${updateRecord.status} not allowed.`,
      );
    }

    if (
      updateRecord.status === RefundRequestStatus.DISPUTE_RAISED &&
      request.closureDate < getNow()
    ) {
      throw new BadRequestException(
        `Dispute can only be raised within ${SCHEMA_VALIDATIONS.DISPUTE_DURATION} day(s) after the issue is closed`,
      );
    }

    // Vendor Email
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      request.booking.companyId,
    );

    if (
      updateRecord.status === RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND ||
      updateRecord.status === RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND
    ) {
      // Check if refund already given + now approved > 100
      const { netRefundPercentage } = await this.getNetRefundGivenForBooking(
        request.bookingId,
      );
      if (netRefundPercentage + updateRecord.percentageApproved > 100) {
        throw new BadRequestException(
          'Total Refund Percentage cannot exceed 100%',
        );
      }

      if (user.active_role === Role.ADMIN) {
        updateRecord.isAdminApproved = true;
      } else {
        updateRecord.isVendorApproved = true;
      }
      // Trigger Refund here
      updateRecord.amountRefunded =
        (request.booking.total * updateRecord.percentageApproved) / 100;

      const quote: CancellationQuoteDto = {
        refundAmount: updateRecord.amountRefunded,
        value: updateRecord.percentageApproved,
      };

      const pgPaymentId = await this.bookingService.getPgPaymentId(
        request.booking.id,
      );

      // Create Refund For Booking
      const refundResult: RefundResultDto = await this.createRefundForBooking(
        request.booking,
        quote,
        pgPaymentId,
        RefundType.DISPUTE_RESOLUTION,
        user,
        vendorEmail,
        false,
        request.id,
      );

      if (refundResult.status !== RefundStatusType.PROCESSED) {
        updateRecord.status =
          updateRecord.status === RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND
            ? RefundRequestStatus.ISSUE_CLOSED_AWAITING_REFUND
            : RefundRequestStatus.DISPUTE_CLOSED_AWAITING_REFUND;
      }
    }

    // Update Refund Request and Create History
    const requestResult = await this.updateRefundRequestAndCreateHistory(
      request,
      updateRecord,
      user,
    );

    // Fetch Data for Email
    const { userMessage, raisedDate } = await this.getLastUserMessageandDate(
      request.id,
      updateRecord.status,
    );

    // Send Email to User
    EmailHelper.getInstance().sendUpdateIssueStatusMail(
      updateRecord.status,
      request,
      request.booking.bookingNumber,
      request.booking.assetType,
      raisedDate,
      userMessage,
      updateRecord.message,
      [request.booking.email, request.booking.user.email],
      request.booking.email,
      request.booking.assetName,
      Role.CUSTOMER,
    );

    // Send Email to Vendor
    EmailHelper.getInstance().sendUpdateIssueStatusMail(
      updateRecord.status,
      request,
      request.booking.bookingNumber,
      request.booking.assetType,
      raisedDate,
      userMessage,
      updateRecord.message,
      [vendorEmail],
      request.booking.email,
      request.booking.assetName,
      Role.VENDOR,
    );

    // Send Email to Admin if status is dispute raised, dispute closed, dispute closed with refund.
    if (
      updateRecord.status === RefundRequestStatus.DISPUTE_RAISED ||
      updateRecord.status === RefundRequestStatus.DISPUTE_CLOSED ||
      updateRecord.status ===
        RefundRequestStatus.DISPUTE_CLOSED_AWAITING_REFUND ||
      updateRecord.status === RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND
    ) {
      EmailHelper.getInstance().sendUpdateIssueStatusMail(
        updateRecord.status,
        request,
        request.booking.bookingNumber,
        request.booking.assetType,
        raisedDate,
        userMessage,
        updateRecord.message,
        [MAIL_CONFIG.adminEmail],
        request.booking.email,
        request.booking.assetName,
        Role.ADMIN,
      );
    }

    return MESSAGE_MAP.REFUND_REQUEST_STATUS[updateRecord.status];
  }

  private async getLastUserMessageandDate(
    refundRequestId: string,
    status: string,
  ) {
    let userMessage: string;
    let raisedDate: Date;
    if (
      status === RefundRequestStatus.DISPUTE_RAISED ||
      status === RefundRequestStatus.DISPUTE_CLOSED ||
      status === RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND ||
      status === RefundRequestStatus.DISPUTE_CLOSED_AWAITING_REFUND
    ) {
      // Get Dispute Message from history
      const disputeHistory = await this.refundRequestHistoryRepository.findOne({
        where: {
          refundRequestId: refundRequestId,
          status: RefundRequestStatus.DISPUTE_RAISED,
        },
        select: { message: true, createdAt: true },
      });

      userMessage = disputeHistory?.message;
      raisedDate = disputeHistory?.createdAt;
    } else {
      const issueHistory = await this.refundRequestHistoryRepository.findOne({
        where: {
          refundRequestId: refundRequestId,
          status: RefundRequestStatus.ISSUE_RAISED,
        },
        select: { message: true, createdAt: true },
      });

      userMessage = issueHistory.message;
      raisedDate = issueHistory.createdAt;
    }
    return { userMessage, raisedDate };
  }

  async findRefundRequests(
    filter: BaseFilterDto<RefundRequest>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<RefundRequestDto>> {
    filter.searchColumns = ['message'];
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];

    if (filter.where['bookingNumber']) {
      filter.where['booking.bookingNumber'] = filter.where['bookingNumber'];
      delete filter.where['bookingNumber'];
    }
    if (filter.where['assetName']) {
      filter.where['booking.assetName'] = filter.where['assetName'];
      delete filter.where['assetName'];
    }
    if (filter.where['assetType']) {
      filter.where['booking.assetType'] = filter.where['assetType'];
      delete filter.where['assetType'];
    }
    let userName;
    if (filter.where['userName']) {
      userName = filter.where['userName'];
      delete filter.where['userName'];
    }

    const builder = this.refundRequestRepository.advanceFilterBuilder(filter);
    builder.leftJoinAndSelect('al.booking', 'booking');
    builder
      .leftJoin('booking.user', 'user', 'user.id = booking.userId')
      .addSelect(['user.firstName', 'user.lastName']);

    if (user.active_role === Role.VENDOR) {
      const companyId = user.active_companyId;

      builder.andWhere('booking.company_id = :companyId', {
        companyId: companyId,
      });
    }

    if (userName) {
      builder.andWhere(
        `CONCAT_WS(' ', user.firstName, user.lastName) ILIKE :userName`,
        { userName: `%${userName.replace('$like', '')}%` },
      );
    }

    const totalCount = await builder.getCount();
    const requests = await builder.getMany();

    const mappedRequests = await this.refundMapper.mapArrayAsync(
      requests,
      RefundRequest,
      RefundRequestDto,
    );

    return {
      totalCount,
      page: filter.page,
      limit: filter.limit,
      rows: mappedRequests,
    };
  }

  async getRefundRequestOfBooking(
    bookingId: string,
  ): Promise<RefundRequestDto> {
    const refundRequest = await this.refundRequestRepository.findOne({
      where: { bookingId: bookingId },
    });

    const mappedRefundRequest = await this.refundMapper.mapAsync(
      refundRequest,
      RefundRequest,
      RefundRequestDto,
    );

    return mappedRefundRequest;
  }

  async getRefundRequestDetails(
    id: string,
    bookingId: string,
    user: AuthPayload,
  ): Promise<RefundRequestDto> {
    // Call These In Parallel

    const [refundRequest] = await Promise.all([
      this.refundRequestRepository.findOneOrThrowError({
        where: { id: id },
        select: { booking: { total: true } },
        relations: {
          history: true,
          booking: true,
        },
        order: { history: { createdAt: 'DESC' } },
      }),
    ]);

    const mappedRefundRequest = await this.refundMapper.mapAsync(
      refundRequest,
      RefundRequest,
      RefundRequestDto,
    );

    return mappedRefundRequest;
  }

  private async updateRefundRequestAndCreateHistory(
    request: RefundRequest,
    data: RefundRequestDto,
    user: AuthPayload,
  ) {
    // update request
    request.status = data.status;
    request.updatedById = user.id;
    request.amountRefunded =
      (isNaN(request.amountRefunded) ? 0 : request.amountRefunded) +
      (data.amountRefunded ?? 0);
    request.percentageApproved =
      (data.percentageApproved ?? 0) + (request.percentageApproved ?? 0);
    request.isAdminApproved = data.isAdminApproved ?? request.isAdminApproved;
    request.isVendorApproved =
      data.isVendorApproved ?? request.isVendorApproved;

    if (
      data.status === RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND ||
      data.status === RefundRequestStatus.ISSUE_CLOSED
    ) {
      request.closureDate = moment(
        getNow().valueOf() +
          timeToMilliseconds(this.appConfigService.disputeDuration, 'h'),
      ).toDate();
    }

    // update request message
    request.message = data.message ?? '';

    // create request History
    const requestHistory = new RefundRequestHistory();
    requestHistory.message = data.message;
    requestHistory.status = data.status;
    requestHistory.createdById = user.id;
    requestHistory.createdByRole = user.active_role;
    requestHistory.refundRequestId = request.id;

    this.refundRequestHistoryRepository.save(requestHistory);

    return this.refundRequestRepository.save(request);
  }

  // *************** REFUNDS ****************

  private async createRefundAndRefundHistory(
    booking: Booking,
    pgPaymentId: string,
    refundAmount: number,
    refundPercentage: number,
    status: RefundStatusType,
    isAutoApproved: boolean,
    createdById: string,
    refundRequestId?: string,
  ) {
    const refund = new Refund(
      booking.id,
      pgPaymentId,
      refundAmount,
      refundPercentage,
      status,
      isAutoApproved,
      createdById,
      refundRequestId,
    );

    // create refund history
    refund.history = [
      {
        status,
        createdById,
      } as RefundHistory,
    ];

    // create refund total --> exclude pgfee,pgfee tax, make others -ve and %age from booking total
    const refundTotals: RefundTotal[] = [];
    booking.bookingTotal.forEach((total) => {
      if (
        total.type !== BookingTotalType.PG_FEE &&
        total.type !== BookingTotalType.PG_FEE_TAX
      ) {
        refundTotals.push({
          type: total.type,
          description: total.description,
          rate: total.rate,
          amount: total.amount * -1 * percentageToRate(refundPercentage),
          billerId: total.billerId,
        } as RefundTotal);
      }
    });

    refund.refundTotals = refundTotals;

    return this.refundRepository.save(refund);
  }

  private async updateRefundAndCreateHistory(
    refundId: string,
    status: RefundStatusType,
    retryCount: number,
    createdById: string,
    metaData: { error: RefundError } | {},
    pgRefundId?: string,
  ) {
    const refund = await this.refundRepository.findOne({
      where: { id: refundId },
      relations: { history: true },
    });
    refund.status = status;
    refund.pgRefundId = pgRefundId;
    refund.retryCount = retryCount;

    const refundHistory = new RefundHistory();
    refundHistory.status = status;
    refundHistory.refundId = refundId;
    refundHistory.createdById = createdById;
    refundHistory.metaData = metaData;

    refund.history.push(refundHistory);

    // create refund history along with save refund

    return this.refundRepository.save(refund);
  }

  // ******   TRIGGER REFUND  ******************

  async createRefundForBooking(
    booking: Booking,
    quote: CancellationQuoteDto,
    pgPaymentId: string,
    refundReason: RefundType,
    user: AuthPayload,
    vendorEmail: string,
    isAutoApproved: boolean,
    refundRequestId?: string,
  ) {
    // 1. Create Refund, Refund History and Refund Total
    const refund = await this.createRefundAndRefundHistory(
      booking,
      pgPaymentId,
      quote.refundAmount,
      quote.value,
      RefundStatusType.PENDING,
      isAutoApproved,
      user.id,
      refundRequestId,
    );

    // 2. Create Razorpay Refund
    return await this.createRazorpayRefund(
      refund,
      booking,
      refundReason,
      user,
      vendorEmail,
    );
  }

  private async createRazorpayRefund(
    refund: Refund,
    booking: Booking,
    refundReason: RefundType,
    user: AuthPayload,
    vendorEmail: string,
  ) {
    // create receipt number from retry count and refund id
    const receiptNumber =
      refund.retryCount > 0
        ? `${refund.id}-retry-${refund.retryCount}`
        : refund.id;

    // 2. Create Razorpay Refund
    const razorpayRefund = await this.razorpayService.refundPayment(
      refund.pgPaymentId,
      refund.refundAmount,
      receiptNumber,
      booking.bookingNumber,
    );

    let refundResult: RefundResultDto;
    // On Error --> Notify Admin
    if ('error' in razorpayRefund) {
      refundResult = {
        status: RefundStatusType.FAILED,
        error: await this.handleRefundFailure(
          refund,
          booking,
          refundReason,
          user,
          vendorEmail,
          razorpayRefund,
        ),
      };
    }

    if ('status' in razorpayRefund && razorpayRefund.status === 'processed') {
      // UPDATE REFUND ON SUCCESS
      refundResult = {
        status: RefundStatusType.PROCESSED,
        success: await this.handleRefundSuccess(
          refund,
          booking,
          refundReason,
          user.id,
          vendorEmail,
          razorpayRefund,
        ),
      };
    } else if (
      'status' in razorpayRefund &&
      razorpayRefund.status === 'pending'
    ) {
      // UPDATE REFUND ON PENDING
      refundResult = {
        status: RefundStatusType.PENDING,
        success: await this.handleRefundPending(
          refund,
          booking,
          refundReason,
          user.id,
          vendorEmail,
          razorpayRefund,
        ),
      };
    }
    return refundResult;
  }

  private async handleRefundFailure(
    refund: Refund,
    booking: Booking,
    refundReason: RefundType,
    user: AuthPayload,
    vendorEmail: string,
    razorpayRefund: RPRefundErrorResponseDto,
  ) {
    // 1. Update Refund and Create History
    const refundResult = await this.updateRefundAndCreateHistory(
      refund.id,
      RefundStatusType.FAILED,
      refund.retryCount,
      user.id,
      { error: razorpayRefund.error },
    );

    // 2. Update Payment Status in Booking
    await this.bookingRepository.update(
      { id: booking.id },
      { paymentStatus: PaymentStatusType.REFUND_FAILED },
    );

    // Notify Admin for refund failure
    EmailHelper.getInstance().sendRefundFailMail(
      RefundStatusType.FAILED,
      refund,
      refundReason,
      booking.bookingNumber,
      MAIL_CONFIG.adminEmail,
      Role.ADMIN,
    );

    // Send Email to Vendor
    EmailHelper.getInstance().sendRefundFailMail(
      RefundStatusType.FAILED,
      refund,
      refundReason,
      booking.bookingNumber,
      vendorEmail,
      Role.VENDOR,
    );
    return razorpayRefund;
  }

  private async handleRefundSuccess(
    refund: Refund,
    booking: Booking,
    refundReason: RefundType,
    userId: string,
    vendorEmail: string,
    razorpayRefund: Refunds.RazorpayRefund | RefundEntity,
  ) {
    // 1. Update Refund and Create History
    const refundResult = await this.updateRefundAndCreateHistory(
      refund.id,
      RefundStatusType.PROCESSED,
      refund.retryCount,
      userId,
      {},
      razorpayRefund.id,
    );

    // 2. Update Payment Status in Booking
    await this.bookingRepository.update(
      { id: booking.id },
      { paymentStatus: PaymentStatusType.REFUND_PROCESSED },
    );

    // Send Email to User
    // TODO: Don't await and handle error
    EmailHelper.getInstance().sendRefundSuccessMail(
      RefundStatusType.PROCESSED,
      refund,
      refundReason,
      booking.bookingNumber,
      [booking.email, booking.user.email],
      Role.CUSTOMER,
    );
    // Send Email to Vendor
    EmailHelper.getInstance().sendRefundSuccessMail(
      RefundStatusType.PROCESSED,
      refund,
      refundReason,
      booking.bookingNumber,
      [vendorEmail],
      Role.VENDOR,
    );
    // Send Email to Admin
    EmailHelper.getInstance().sendRefundSuccessMail(
      RefundStatusType.PROCESSED,
      refund,
      refundReason,
      booking.bookingNumber,
      [MAIL_CONFIG.adminEmail],
      Role.ADMIN,
    );

    return razorpayRefund;
  }

  private async handleRefundPending(
    refund: Refund,
    booking: Booking,
    refundReason: RefundType,
    userId: string,
    vendorEmail: string,
    razorpayRefund: Refunds.RazorpayRefund,
  ) {
    // 1. Update Refund and Create History
    const refundResult = await this.updateRefundAndCreateHistory(
      refund.id,
      RefundStatusType.PENDING,
      refund.retryCount,
      userId,
      // { error: razorpayRefund.error },
      {},
      razorpayRefund.id,
    );

    // // 2. Update Payment Status in Booking
    // await this.bookingRepository.update(
    //   { id: booking.id },
    //   { paymentStatus: PaymentStatusType.REFUND_FAILED },
    // );

    // Notify Admin for refund pending ??
    // EmailHelper.getInstance().sendRefundFailMail(
    //   RefundStatusType.FAILED,
    //   refund,
    //   refundReason,
    //   booking.bookingNumber,
    //   MAIL_CONFIG.adminEmail,
    //   Role.ADMIN,
    // );

    return razorpayRefund;
  }

  async retryRefund(
    refundId: string,
    user: AuthPayload,
  ): Promise<RPRefundErrorResponseDto> {
    // 1. Get Refund
    const refund = await this.refundRepository.findOneOrThrowError({
      where: { id: refundId },
      select: {
        booking: {
          id: true,
          bookingNumber: true,
          assetType: true,
          assetName: true,
          email: true,
          companyId: true,
          user: { id: true, email: true },
        },
      },
      relations: { booking: { user: true }, refundRequest: true },
    });

    if (refund.status !== RefundStatusType.FAILED) {
      throw new BadRequestException('Refund is not in failed state');
    }

    // increase retry count
    refund.retryCount += 1;

    // Vendor Email
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      refund.booking.companyId,
    );

    // 2. Create Razorpay Refund
    const result = await this.createRazorpayRefund(
      refund,
      refund.booking,
      refund.refundRequestId
        ? RefundType.DISPUTE_RESOLUTION
        : RefundType.CANCELLATION,
      user,
      vendorEmail,
    );

    if (result.status === RefundStatusType.FAILED) {
      const message =
        user.active_role === Role.VENDOR
          ? MESSAGES.REFUND_FAILED
          : result.error?.error?.description ??
            'Something went wrong. Please try again.';
      throw new BadRequestException(message);
    }

    if (result.status === RefundStatusType.PROCESSED && refund.refundRequest) {
      // Update Refund Request Status And Create History
      // TODO: Refactor this to a function in next version
      const refundRequest = refund.refundRequest;

      refundRequest.status =
        refundRequest.status ===
        RefundRequestStatus.ISSUE_CLOSED_AWAITING_REFUND
          ? RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND
          : RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND;

      if (
        refundRequest.status === RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND
      ) {
        refundRequest.closureDate = moment(
          getNow().valueOf() +
            timeToMilliseconds(this.appConfigService.disputeDuration, 'h'),
        ).toDate();
      }

      await this.refundRequestRepository.save(refundRequest);

      // create request History
      const requestHistory = new RefundRequestHistory();
      requestHistory.message = 'Failed Refund Retried Successfully';
      requestHistory.status = refundRequest.status;
      requestHistory.createdById = user.id;
      requestHistory.createdByRole = user.active_role;
      requestHistory.refundRequestId = refundRequest.id;

      await this.refundRequestHistoryRepository.save(requestHistory);
    }

    return { status: result.status, statusCode: 204, error: null };
  }

  //Validate and update refund from webhook
  async validateAndUpdateRefund(data: any, signature: string) {
    try {
      const isValid = this.razorpayService.validateWebhook(data, signature);
      if (!isValid) {
        throw new BadRequestException('Invalid Signature');
      }
      const razorpayResponse: RazorPayResponseDto = data;

      switch (razorpayResponse.event) {
        case 'refund.processed':
          const rpRefund = (data.payload as RPSuccessOrderPayload).refund
            .entity;
          // 1. Get Refund
          const refund = await this.refundRepository.findOne({
            where: {
              pgRefundId: rpRefund.id,
              status: RefundStatusType.PENDING,
            },
            select: {
              id: true,
              refundRequestId: true,
              refundNumber: true,
              retryCount: true,
              booking: {
                id: true,
                userId: true,
                companyId: true,
                email: true,
                bookingNumber: true,
                assetName: true,
                assetType: true,
                user: { id: true, email: true },
              },
            },
            relations: { booking: { user: true }, refundRequest: true },
          });

          if (!refund) {
            return { message: 'Pending refund not found' };
          }
          const vendorEmail = await this.userService.findVendorEmailByCompanyId(
            refund.booking.companyId,
          );

          await this.handleRefundSuccess(
            refund,
            refund.booking,
            refund.refundRequestId
              ? RefundType.DISPUTE_RESOLUTION
              : RefundType.CANCELLATION,
            refund.booking.userId,
            vendorEmail,
            (data.payload as RPSuccessOrderPayload).refund
              .entity as Refunds.RazorpayRefund,
          );

          // Update Refund Request Status And Create History
          // TODO: Refactor this to a function in next version
          if (refund.refundRequestId && refund.refundRequest) {
            const refundRequest = refund.refundRequest;

            refundRequest.status =
              refundRequest.status ===
              RefundRequestStatus.ISSUE_CLOSED_AWAITING_REFUND
                ? RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND
                : RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND;

            if (
              refundRequest.status ===
              RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND
            ) {
              refundRequest.closureDate = moment(
                getNow().valueOf() +
                  timeToMilliseconds(
                    this.appConfigService.disputeDuration,
                    'h',
                  ),
              ).toDate();
            }

            await this.refundRequestRepository.save(refundRequest);

            // create request History
            const requestHistory = new RefundRequestHistory();
            requestHistory.message = 'Pending Refund Processed by Webhook';
            requestHistory.status = refundRequest.status;
            requestHistory.createdById = refund.booking.userId;
            requestHistory.createdByRole = Role.ADMIN; // TODO: Actually by System
            requestHistory.refundRequestId = refundRequest.id;

            await this.refundRequestHistoryRepository.save(requestHistory);
          }

          break;
        case 'refund.failed':
          break;
      }
    } catch (error) {
      console.log('refund webkook error', error);
      throw new BadRequestException('Something went wrong. Please try again.');
    }
  }
}
