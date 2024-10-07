import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
  forwardRef,
} from '@nestjs/common';
import { BookingRepository } from 'src/repositories/booking.repository';
import { BookingServiceInterface } from './interfaces/booking.service.interface';
import { BookingDto } from './dtos/booking.dto';
import {
  Booking,
  BookingExperienceSchedule,
  BookingHistory,
  BookingTrainingSchedule,
  Experience,
  ExperienceCustomSlot,
  SchedularProcess,
  Training,
  TrainingCustomSlot,
} from '../entities';
import { Mapper } from '@automapper/core';
import { InjectMapper } from '@automapper/nestjs';
import {
  BookingStatusType,
  isBookingStatusAllowedForRole,
  isBookingStatusAllowedForUpdate,
} from 'src/common/types/booking-status.type';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Role } from 'src/common/types/role';
import { Brackets, FindOptionsWhere, In, LessThanOrEqual, Not } from 'typeorm';
import { BookingExperienceScheduleRepository } from 'src/repositories/booking-experience-schedule.repository';
import { BookingExperienceOptionRepository } from 'src/repositories/booking-experience-option.repository';
import { AssetType } from 'src/common/types/asset.type';
import { BookingTrainingScheduleRepository } from 'src/repositories/booking-training-schedule.repository';
import { BookingTrainingOptionRepository } from 'src/repositories/booking-training-option.repository';
import {
  getfilterBookingCondition,
  removeSpecialCharacters,
} from 'src/common/helpers/string.helper';
import { BookingFilterDto } from 'src/common/dtos/booking-filter.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { DEFAULTS, MESSAGE, PAGINATION } from 'src/common/constants';
import {
  BookingDateRange,
  ScheduleDateRange,
  getStartDateFromLimit,
} from 'src/common/types/date-range.type';
import { BookingBaseFilterDto } from 'src/common/dtos/booking-base-filter.dto';
import { UpdateBookingStatusDto } from './dtos/update-booking-status.dto';
import { BookingHistoryRepository } from 'src/repositories/booking-history.repository';
import { BookingStatusRepository } from 'src/repositories/booking-status.repository';
import { BookingHistoryDto } from './dtos/booking-history.dto';
import { BookingSchedule } from './entities/booking-schedule.entity';
import {
  combineDateAndTime,
  getNow,
  getTimeDifference,
  timeToMilliseconds,
  yesterday,
} from 'src/common/helpers/date-time.helper';
import { TrainingCustomSlotRepository } from 'src/repositories/training-custom-slot.repository';
import { ExperienceCustomSlotRepository } from 'src/repositories/experience-custom-slot.repository';
import { RefundServiceInterface } from '../refund/interfaces/refund.service.interface';
import { EmailHelper } from 'src/mails/email.helper';
import {
  ExperienceRepository,
  TrainingRepository,
  UserRepository,
} from 'src/repositories';
import { CancellationQuoteDto } from './dtos/cancellation-quote.dto';
import { BookingRefundPolicyRepository } from 'src/repositories/booking-refund-policy.repository';
import { UserService } from '../user/users.service';
import { ADMIN_ID } from 'src/database/seed-constants';
import * as moment from 'moment-timezone';
import { RefundType } from 'src/common/types/refund.type';
import { MESSAGE_MAP } from './constants';
import { fixDecimalNumber } from 'src/common/helpers/number.helper';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';
import { AppConfigService } from 'src/config/app/config.service';
import { BookingTotalRepository } from 'src/repositories/booking-total.repository';
import { SchedularServiceInterface } from '../schedular/interfaces/schedular.service.interface';
import {
  SchedularProcessStatus,
  SchedularProcessType,
} from 'src/common/types/schedular-process.type';
import { WaitlistServiceInterface } from '../waitlist/interfaces/waitlist.service.interface';

@Injectable()
export class BookingService implements BookingServiceInterface {
  constructor(
    private readonly appConfigService: AppConfigService,
    @Inject(forwardRef(() => 'RefundServiceInterface'))
    private readonly refundService: RefundServiceInterface,
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    @Inject('WaitlistServiceInterface')
    private readonly waitlistService: WaitlistServiceInterface,
    private readonly bookingRepository: BookingRepository,
    private readonly bookingExperienceScheduleRepository: BookingExperienceScheduleRepository,
    private readonly bookingExperienceOptionRepository: BookingExperienceOptionRepository,
    private readonly bookingTrainingScheduleRepository: BookingTrainingScheduleRepository,
    private readonly bookingTrainingOptionRepository: BookingTrainingOptionRepository,
    private readonly bookingHistoryRepository: BookingHistoryRepository,
    private readonly bookingTotalRepository: BookingTotalRepository,
    private readonly bookingStatusRepository: BookingStatusRepository,
    private readonly bookingRefundPolicyRepository: BookingRefundPolicyRepository,
    private readonly trainingRepository: TrainingRepository,
    private readonly experienceRepository: ExperienceRepository,
    private readonly trainingCustomSlotRepository: TrainingCustomSlotRepository,
    private readonly experienceCustomSlotRepository: ExperienceCustomSlotRepository,
    private readonly userRepository: UserRepository,
    @InjectMapper() private readonly bookingMapper: Mapper,
    @Inject('SchedularServiceInterface')
    private readonly schedulerService: SchedularServiceInterface,
  ) {}

  // TODO: Remove this if unused
  async create(data: BookingDto, userId: string) {
    const booking = await this.bookingMapper.mapAsync(
      data,
      BookingDto,
      Booking,
    );
    booking.userId = userId;
    booking.status = BookingStatusType.PENDING;

    const status = await this.bookingStatusRepository.findOneOrThrowError({
      where: { name: BookingStatusType.PENDING },
    });

    // save and insert in parallel
    await Promise.all([
      this.bookingRepository.saveWithAudit(booking, userId),
      this.bookingHistoryRepository.repo.insert({
        bookingId: booking.id,
        createdById: userId,
        statusId: status.id,
      }),
    ]);
    return this.bookingMapper.mapAsync(booking, Booking, BookingDto);
  }

  //TODO:Add vendor company restrictions
  async getBookingDetails(
    bookingId: string,
    user: AuthPayload,
  ): Promise<BookingDto> {
    const condition: FindOptionsWhere<Booking> =
      getfilterBookingCondition(bookingId);
    if (user.active_role === Role.CUSTOMER) {
      condition.userId = user.id;
    } else if (user.active_role === Role.VENDOR) {
      condition.companyId = user.active_companyId;
    }
    const booking = await this.bookingRepository.findOneOrThrowError({
      where: condition,
      select: {
        bookingTotal: {
          id: true,
          type: true,
          description: true,
          rate: true,
          amount: true,
        },
        user: { firstName: true, lastName: true },
        company: { displayName: true, slug: true, gstNumber: true },
        order: { paymentMethod: true },
        invoice: { invoiceNumber: true, basePath: true, fileName: true },
        refundPolicies: {
          id: true,
          value: true,
          days: true,
          hours: true,
          order: true,
        },
      },
      relations: {
        bookingTotal: true,
        user: true,
        company: true,
        order: true,
        invoice: true,
        refundPolicies: true,
        refundRequest: true,
      },
    });
    let asset: Experience | Training;
    switch (booking.assetType) {
      case AssetType.EXPERIENCE:
        [booking.experienceSchedule, booking.experienceOptions, asset] =
          await Promise.all([
            this.bookingExperienceScheduleRepository.findOne({
              where: { bookingId: booking.id },
            }),
            this.bookingExperienceOptionRepository.findAll({
              where: { bookingId: booking.id },
            }),
            this.experienceRepository.findOne({
              where: { id: booking.assetId, images: { isPrimary: true } },
              select: {
                id: true,
                shortDescription: true,
                images: { publicUrl: true },
              },
              relations: { images: true },
            }),
          ]);
        break;
      case AssetType.TRAINING:
        [booking.trainingSchedule, booking.trainingOptions, asset] =
          await Promise.all([
            this.bookingTrainingScheduleRepository.findOne({
              where: { bookingId: booking.id },
            }),
            this.bookingTrainingOptionRepository.findAll({
              where: { bookingId: booking.id },
            }),
            this.trainingRepository.findOne({
              where: { id: booking.assetId, images: { isPrimary: true } },
              select: {
                id: true,
                shortDescription: true,
                images: { publicUrl: true },
              },
              relations: { images: true },
            }),
          ]);
        break;
    }

    const result = await this.bookingMapper.mapAsync(
      booking,
      Booking,
      BookingDto,
    );
    result.assetPrimaryImage = asset?.images?.[0]?.publicUrl;
    result.shortDescription =
      result.shortDescription ?? asset?.shortDescription;
    return result;
  }

  async getBookingHistory(bookingId: string, user: AuthPayload): Promise<any> {
    const bookingHistory = await this.bookingHistoryRepository.findAll({
      where: { bookingId, status: { name: Not(BookingStatusType.PENDING) } },
      select: {
        status: { name: true },
        orderHistory: { pgPaymentId: true },
        createdBy: { email: true, firstName: true, lastName: true },
      },
      relations: { status: true, orderHistory: true, createdBy: true },
      order: { createdAt: 'DESC' },
    });

    const mappedBookingHistory = await this.bookingMapper.mapArrayAsync(
      bookingHistory,
      BookingHistory,
      BookingHistoryDto,
    );

    return mappedBookingHistory;
  }

  async getAllPoliciesOfBooking(bookingId: string) {
    const allPolicies = await this.bookingRefundPolicyRepository.findAll({
      where: { bookingId },
      select: { value: true, days: true, hours: true, order: true, id: true },
      order: { order: 'ASC' },
    });

    return allPolicies;
  }

  // TODO: Reuse this function everywhere
  async getBookingSchedule(bookingId: string, assetType: AssetType) {
    let bookingSchedule: BookingSchedule;
    switch (assetType) {
      case AssetType.EXPERIENCE:
        bookingSchedule =
          await this.bookingExperienceScheduleRepository.findOne({
            where: { bookingId },
          });
        break;
      case AssetType.TRAINING:
        bookingSchedule = await this.bookingTrainingScheduleRepository.findOne({
          where: { bookingId },
        });
        break;
    }
    return bookingSchedule;
  }

  async getCancellationQuote(
    bookingIdOrNumber: string,
    user: AuthPayload,
  ): Promise<any> {
    const booking = await this.bookingRepository.findOneOrThrowError({
      where: getfilterBookingCondition(bookingIdOrNumber),
      select: {
        id: true,
        status: true,
        assetType: true,
        assetId: true,
        userId: true,
        total: true,
      },
    });

    // check validations
    if (user.id !== booking.userId) {
      throw new ForbiddenException('This is not your booking');
    }
    if (
      !isBookingStatusAllowedForUpdate(
        booking.status,
        BookingStatusType.CANCELLED,
      )
    ) {
      throw new BadRequestException('Cancellation not allowed');
    }

    let refundPolicies = await this.getAllPoliciesOfBooking(booking.id);

    let assetSchedule: BookingSchedule;
    switch (booking.assetType) {
      case AssetType.TRAINING:
        assetSchedule = await this.bookingTrainingScheduleRepository.findOne({
          where: { bookingId: booking.id },
          select: { startDate: true, startTime: true },
        });
        break;
      case AssetType.EXPERIENCE:
        assetSchedule = await this.bookingExperienceScheduleRepository.findOne({
          where: { bookingId: booking.id },
          select: { startDate: true, startTime: true },
        });

        break;
    }

    if (refundPolicies.length === 0) {
      return;
    }

    // check which policy is applicable
    const startDate = combineDateAndTime(
      assetSchedule.startDate,
      assetSchedule.startTime ?? DEFAULTS.SLOT_START_TIME,
    );

    const applicablePolicy = refundPolicies.find((policy) => {
      const mommentDate = moment()
        .add(moment.duration(policy.days, 'days'))
        .add(moment.duration(policy.hours, 'hours'));
      const timeDiff = getTimeDifference(startDate, mommentDate.toDate());
      return timeDiff > 0;
    });

    if (!applicablePolicy) {
      return;
    }
    const quote = new CancellationQuoteDto(applicablePolicy);
    quote.bookingAmount = booking.total;
    quote.refundAmount = fixDecimalNumber(
      booking.total * (applicablePolicy.value / 100),
      2,
    );

    return quote;
  }

  async cancelBooking(
    id: string,
    user: AuthPayload,
    quote: CancellationQuoteDto = null,
  ) {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      select: {
        id: true,
        status: true,
        bookingNumber: true,
        total: true,
        userId: true,
        assetType: true,
        assetName: true,
        assetId: true,
        email: true,
        billingFirstName: true,
        companyId: true,
      },
      lock: { mode: 'pessimistic_write' },
    });

    if (!booking) {
      return;
    }

    if (
      !isBookingStatusAllowedForUpdate(
        booking.status,
        BookingStatusType.CANCELLED,
      )
    ) {
      throw new BadRequestException('Cancellation not allowed');
    }

    let cancellationQuote: CancellationQuoteDto | null;

    // Get Applicable Refund Policy if cancelled by Customer
    if (user.active_role === Role.CUSTOMER) {
      cancellationQuote = await this.getCancellationQuote(id, user);
    } else if (!quote || quote.refundAmount < booking.total) {
      throw new BadRequestException('Invalid refund amount');
    } else {
      //Default value if vendor cancels
      quote.value = 100;
      quote.refundAmount = booking.total;
      cancellationQuote = quote;
    }

    if (cancellationQuote && cancellationQuote.refundAmount > booking.total) {
      throw new BadRequestException(
        'Refund amount cannot be greater than booking amount',
      );
    }

    // 2. Update Booking Status and Create History
    await this.updateBookingStatusAndCreateHistory(
      id,
      user.id,
      BookingStatusType.CANCELLED,
      cancellationQuote?.comments,
    );

    booking.bookingTotal = await this.bookingTotalRepository.findAll({
      where: { bookingId: id },
    });

    // Get User Email
    const bookingUser = await this.userRepository.findOne({
      where: { id: booking.userId },
      select: { email: true },
    });
    booking.user = bookingUser;

    // 6. Revert booked quantity
    // BUG: If cancelBooking is rolled back, everything is rolled back but not
    //      the revertBookedQuantity function.
    await this.revertBookedQuantity([booking]);

    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      booking.companyId,
    );

    // 7. Create Refund for Booking
    if (cancellationQuote && typeof cancellationQuote !== null) {
      const pgPaymentId = await this.getPgPaymentId(booking.id);

      await this.refundService.createRefundForBooking(
        booking,
        cancellationQuote,
        pgPaymentId,
        RefundType.CANCELLATION,
        user,
        vendorEmail,
        true,
      );
    }

    // 8. Send Email

    try {
      // Get Booking Schedule Details
      const bookingSchedule = await this.getBookingSchedule(
        booking.id,
        booking.assetType,
      );

      // Send Email to User
      EmailHelper.getInstance().sendUpdateBookingStatusMail(
        BookingStatusType.CANCELLED,
        booking,
        bookingSchedule,
        [booking.email, booking.user.email],
        Role.CUSTOMER,
        user.active_role === Role.VENDOR,
        cancellationQuote?.comments,
      );
      // Send Email to Vendor
      EmailHelper.getInstance().sendUpdateBookingStatusMail(
        BookingStatusType.CANCELLED,
        booking,
        bookingSchedule,
        [vendorEmail],
        Role.VENDOR,
        user.active_role === Role.VENDOR,
        cancellationQuote?.comments,
      );
    } catch (error) {
      console.log('Error Fetching data for email', error);
    }

    return { id: booking.id, status: BookingStatusType.CANCELLED };
  }

  async revertBookedQuantity(bookings: Booking[]) {
    let trainingSlotsToSendEmails: TrainingCustomSlot[] = [];
    let experienceSlotsToSendEmails: ExperienceCustomSlot[] = [];

    let bookingIds = bookings.map((booking) => booking.id);

    // Training

    // find total booked quantity for each custom slot
    const trainingBookingSchedules =
      await this.bookingTrainingScheduleRepository.repo
        .createQueryBuilder()
        .select('sum(quantity)', 'totalQuantity')
        .addSelect('BookingTrainingSchedule.slotId', 'slot_id')
        .where('BookingTrainingSchedule.bookingId IN (:...bookingIds)', {
          bookingIds,
        })
        .groupBy('slot_id')
        .getRawMany();

    const trainingCustomSlotsIds = trainingBookingSchedules.map(
      (schedule) => schedule.slot_id,
    );

    const trainingCustomSlots = await this.trainingCustomSlotRepository.findAll(
      {
        where: { id: In(trainingCustomSlotsIds) },
        select: { id: true, bookedQuantity: true, quantity: true },
        lock: { mode: 'pessimistic_write' },
      },
    );

    // revert Inventory --> booked quantity of each slot
    for (const customSlot of trainingCustomSlots) {
      const schedule = trainingBookingSchedules.find(
        (schedule) => schedule.slot_id === customSlot.id,
      );

      // Check if this slot was full
      if (customSlot.bookedQuantity === customSlot.quantity) {
        trainingSlotsToSendEmails.push(customSlot);
      }

      // customSlot.bookedQuantity -= schedule.totalQuantity;
      // trainingCustomSlotsToUpdate.push(customSlot);
      await this.trainingCustomSlotRepository.decrement(
        { id: customSlot.id },
        'bookedQuantity',
        schedule.totalQuantity,
      );
    }

    // Experience

    // find total booked quantity for each custom slot
    const experienceBookingSchedules =
      await this.bookingExperienceScheduleRepository.repo
        .createQueryBuilder()
        .select('sum(quantity)', 'totalQuantity')
        .addSelect('BookingExperienceSchedule.slotId', 'slot_id')
        .where('BookingExperienceSchedule.bookingId IN (:...bookingIds)', {
          bookingIds,
        })
        .groupBy('slot_id')
        .getRawMany();

    const experienceCustomSlotsIds = experienceBookingSchedules.map(
      (schedule) => schedule.slot_id,
    );

    const experienceCustomSlots =
      await this.experienceCustomSlotRepository.findAll({
        where: { id: In(experienceCustomSlotsIds) },
        select: { id: true, bookedQuantity: true, quantity: true },
        lock: { mode: 'pessimistic_write' },
      });

    for (const customSlot of experienceCustomSlots) {
      const schedule = experienceBookingSchedules.find(
        (schedule) => schedule.slot_id === customSlot.id,
      );

      // Check if this slot was full
      if (customSlot.bookedQuantity === customSlot.quantity) {
        experienceSlotsToSendEmails.push(customSlot);
      }

      // customSlot.bookedQuantity -= schedule.totalQuantity;
      // experienceCustomSlotsToUpdate.push(customSlot);
      await this.experienceCustomSlotRepository.decrement(
        { id: customSlot.id },
        'bookedQuantity',
        schedule.totalQuantity,
      );
    }

    // Send Emails to Waitlisted Slots
    if (trainingSlotsToSendEmails.length > 0) {
      await this.waitlistService.sendEmailToAllWaitlistedSlots(
        trainingSlotsToSendEmails.map((slot) => slot.id),
        AssetType.TRAINING,
      );
    }
    if (experienceSlotsToSendEmails.length > 0) {
      await this.waitlistService.sendEmailToAllWaitlistedSlots(
        experienceSlotsToSendEmails.map((slot) => slot.id),
        AssetType.EXPERIENCE,
      );
    }

    // update in parallel
    // await Promise.all([
    //   this.trainingCustomSlotRepository.saveMultiple(
    //     trainingCustomSlotsToUpdate,
    //   ),
    //   this.experienceCustomSlotRepository.saveMultiple(
    //     experienceCustomSlotsToUpdate,
    //   ),
    // ]);
  }

  async getPgPaymentId(bookingId: string) {
    const bookingHistory = await this.bookingHistoryRepository.findOne({
      where: { bookingId, status: { name: BookingStatusType.CONFIRMED } },
      select: {
        id: true,
        bookingId: true,
        orderHistory: {
          id: true,
          orderId: true,
          status: true,
          pgPaymentId: true,
        },
        booking: {
          id: true,
          bookingNumber: true,
          userId: true,
          assetType: true,
          assetId: true,
          total: true,
        },
      },
      relations: { orderHistory: true, status: true, booking: true },
    });
    if (!bookingHistory) {
      throw new BadRequestException(
        'You have not yet paid for this booking. Please pay first to cancel the booking',
      );
    }
    return bookingHistory.orderHistory.pgPaymentId;
  }

  async createBookingHistory(
    userId: string,
    status: BookingStatusType = BookingStatusType.PENDING,
  ) {
    const bookingStatus = await this.bookingStatusRepository.findOne({
      where: { name: status },
    });
    return {
      statusId: bookingStatus.id,
      createdById: userId,
    } as BookingHistory;
  }

  async getUserBookings(userId: string, filter: BookingFilterDto) {
    // const bookings = await this.bookingRepository.
    const baseFilter = new BookingBaseFilterDto();
    baseFilter.search = filter.search;
    baseFilter.where = { userId };
    if (filter.status) {
      baseFilter.where.status = filter.status;
    }
    if (filter.bookingDateRange) {
      // baseFilter.where['experienceSchedule.startDate$gte(CAST($val AS DATE))'] =
      if (filter.bookingEndDate) {
        baseFilter.where['bookingEndDate'] = filter.bookingEndDate;
      }
      if (filter.bookingDateRange === BookingDateRange.CUSTOM) {
        baseFilter.bookingDateRange = BookingDateRange.CUSTOM;
        if (filter.bookingStartDate) {
          baseFilter.where['bookingStartDate'] = filter.bookingStartDate;
        }
      } else {
        baseFilter.where['bookingStartDate'] = getStartDateFromLimit(
          filter.bookingDateRange,
        );
      }
    }
    if (filter.scheduleDateRange) {
      baseFilter.dateRange = filter.scheduleDateRange;
      if (filter.scheduleEndDate) {
        baseFilter.where['endDate'] = filter.scheduleEndDate;
      }
      if (
        filter.scheduleDateRange === ScheduleDateRange.CUSTOM &&
        filter.scheduleStartDate
      ) {
        baseFilter.where['startDate'] = filter.scheduleStartDate;
      } else if (filter.scheduleDateRange === ScheduleDateRange.PAST) {
        baseFilter.where['endDate'] = new Date();
      }
    }
    baseFilter.where['al.status'] = [
      BookingStatusType.CONFIRMED,
      BookingStatusType.CANCELLED,
      BookingStatusType.STARTED,
      BookingStatusType.COMPLETED,
      BookingStatusType.NO_SHOW,
    ];
    baseFilter.page = filter.page ?? PAGINATION.PAGE;
    baseFilter.limit = filter.limit ?? PAGINATION.LIMIT;
    baseFilter.where.assetType = filter.assetType;
    const companyId = null;
    return this.getAllBookings(baseFilter, companyId, filter.bookingDateRange);
  }

  async getAllBookings(
    filter: BookingBaseFilterDto,
    companyId: string = null,
    bookingDateRange: BookingDateRange = null,
  ): Promise<PaginatedResponse<BookingDto>> {
    let startDate, endDate;
    let dateCondition: Record<string, string> = {};
    let expDateConditionText = '',
      trDateConditionText = '';
    let scheduleId, slotId;

    let fullName = filter.where['fullName'];
    delete filter.where['fullName'];

    let phoneNumber = filter.where['phoneNumber'];
    delete filter.where['phoneNumber'];

    function dateAlias(alias: string, key: string, val: string, op: string) {
      return ` AND ${alias}.${key} ${op} (CAST(:${val} AS TIMESTAMP WITH TIME ZONE))`;
    }

    //filter by booking date
    if (filter.where['bookingStartDate']) {
      filter.where['createdAt$gte'] = filter.where['bookingStartDate'];
      delete filter.where['bookingStartDate'];
    }
    if (filter.where['bookingEndDate']) {
      filter.where['createdAt$lte'] = moment(filter.where['bookingEndDate'])
        .set('hour', 23)
        .set('minute', 59)
        .set('second', 59)
        .format('YYYY-MM-DD HH:mm:ssZ');
      delete filter.where['bookingEndDate'];
    }

    if (filter.where['scheduleId']) {
      scheduleId = filter.where['scheduleId'];
      delete filter.where['scheduleId'];
    }
    if (filter.where['slotId']) {
      slotId = filter.where['slotId'];
      delete filter.where['slotId'];
    }
    let isGstRegisteredVendor;
    if (filter.where['isGstRegisteredVendor'] !== undefined) {
      isGstRegisteredVendor = filter.where['isGstRegisteredVendor'];
      delete filter.where['isGstRegisteredVendor'];
    }
    Object.keys(filter.where).forEach((key) => {
      if (key.includes('bookingDate')) {
        filter.where[key.replace('bookingDate', 'createdAt')] =
          filter.where[key];
        delete filter.where[key];
      }
    });

    //filter by schedule date
    let startKey: string = 'startDate',
      endKey: string = 'endDate';
    if (filter.dateRange === ScheduleDateRange.CUSTOM) {
      startKey = 'startDate';
      endKey = 'startDate';
    } else if (filter.dateRange === ScheduleDateRange.ONGOING) {
      filter.where['startDate'] = getNow();
      filter.where['endDate'] = getNow();
    } else if (filter.dateRange === ScheduleDateRange.UPCOMING) {
      startKey = 'startDate';
      endKey = 'startDate';
      filter.where['startDate'] = getNow();
    } else if (filter.dateRange === ScheduleDateRange.PAST) {
      startKey = 'endDate';
      endKey = 'endDate';
      filter.where['endDate'] = getNow();
    }
    if (filter.where['startDate']) {
      if (filter.dateRange === ScheduleDateRange.ONGOING) {
        startDate = moment(filter.where['startDate']);
        expDateConditionText += dateAlias(
          'experienceSchedule',
          startKey,
          'startDate',
          '<=',
        );
        trDateConditionText += dateAlias(
          'trainingSchedule',
          startKey,
          'startDate',
          '<=',
        );
      } else if (filter.dateRange === ScheduleDateRange.CUSTOM) {
        startDate = moment(filter.where['startDate'])
          .set('hour', 0)
          .set('minute', 0)
          .set('second', 0)
          .format('YYYY-MM-DD HH:mm:ssZ');
        expDateConditionText += dateAlias(
          'experienceSchedule',
          startKey,
          'startDate',
          '>=',
        );
        trDateConditionText += dateAlias(
          'trainingSchedule',
          startKey,
          'startDate',
          '>=',
        );
      } else {
        startDate = moment(filter.where['startDate'])
          .set('hour', 23)
          .set('minute', 59)
          .set('second', 59)
          .format('YYYY-MM-DD HH:mm:ssZ');
        expDateConditionText += dateAlias(
          'experienceSchedule',
          startKey,
          'startDate',
          '>=',
        );
        trDateConditionText += dateAlias(
          'trainingSchedule',
          startKey,
          'startDate',
          '>=',
        );
      }
      delete filter.where['startDate'];

      dateCondition.startDate = startDate;
    }
    if (filter.where['endDate']) {
      endDate = moment(filter.where['endDate'])
        .set('hour', 0)
        .set('minute', 0)
        .set('second', 0)
        .format('YYYY-MM-DD HH:mm:ssZ');
      if (filter.dateRange === ScheduleDateRange.ONGOING) {
        expDateConditionText += dateAlias(
          'experienceSchedule',
          endKey,
          'endDate',
          '>=',
        );
        trDateConditionText += dateAlias(
          'trainingSchedule',
          endKey,
          'endDate',
          '>=',
        );
      } else if (filter.dateRange === ScheduleDateRange.CUSTOM) {
        endDate = moment(filter.where['endDate'])
          .set('hour', 23)
          .set('minute', 59)
          .set('second', 59)
          .format('YYYY-MM-DD HH:mm:ssZ');
        expDateConditionText += dateAlias(
          'experienceSchedule',
          endKey,
          'endDate',
          '<=',
        );
        trDateConditionText += dateAlias(
          'trainingSchedule',
          endKey,
          'endDate',
          '<=',
        );
      } else {
        expDateConditionText += dateAlias(
          'experienceSchedule',
          endKey,
          'endDate',
          '<=',
        );
        trDateConditionText += dateAlias(
          'trainingSchedule',
          endKey,
          'endDate',
          '<=',
        );
      }

      delete filter.where['endDate'];
      dateCondition.endDate = endDate;
    }

    filter.searchColumns = ['assetName', 'bookingNumber'];
    filter.relations = {
      experienceOptions: true,
      trainingOptions: true,
      company: true,
      user: true,
    };

    if (filter.where['companyName']) {
      filter.where['company.displayName'] = filter.where['companyName'];
      delete filter.where['companyName'];
    }
    let lastNameSort;
    if (filter.sort) {
      filter.sort = filter.sort.map((sortObj) => {
        if (sortObj.companyName) {
          return { 'company.displayName': sortObj.companyName };
        }
        if (sortObj.fullName) {
          lastNameSort = { 'user.lastName': sortObj.fullName };
          return {
            'user.firstName': sortObj.fullName,
          };
        }
        if (sortObj.bookingDate) {
          return { createdAt: sortObj.bookingDate };
        }
        return sortObj;
      });
      if (lastNameSort) {
        filter.sort.push(lastNameSort);
      }
    } else {
      filter.sort = [{ createdAt: 'DESC' }];
    }

    //add sort
    if (
      [
        ScheduleDateRange.UPCOMING,
        ScheduleDateRange.ONGOING,
        ScheduleDateRange.PAST,
        ScheduleDateRange.CUSTOM,
      ].includes(filter.dateRange)
    ) {
      const columnToSort =
        filter.where['assetType'] === AssetType.EXPERIENCE
          ? 'experienceSchedule.startDate'
          : 'trainingSchedule.startDate';

      filter.sort = [
        {
          [columnToSort]:
            filter.dateRange === ScheduleDateRange.PAST ? 'DESC' : 'ASC',
        },
      ];
    }

    //default filter
    filter.where['al.status'] = filter.where['al.status'] ?? [
      BookingStatusType.CONFIRMED,
      BookingStatusType.CANCELLED,
      BookingStatusType.STARTED,
      BookingStatusType.COMPLETED,
      BookingStatusType.NO_SHOW,
    ];

    const builder = this.bookingRepository.advanceFilterBuilder(filter);

    if (
      [
        ScheduleDateRange.UPCOMING,
        ScheduleDateRange.ONGOING,
        ScheduleDateRange.PAST,
      ].includes(filter.dateRange)
    ) {
      builder.addSelect(
        `CASE WHEN experienceSchedule.startDate IS NULL THEN trainingSchedule.startDate ELSE experienceSchedule.startDate END`,
        'scheduleStartDate',
      );
      // builder.addOrderBy('al_scheduleStartDate', 'ASC');
    }

    //filter condition by schedule date
    builder.leftJoinAndSelect(
      'al.experienceSchedule',
      'experienceSchedule',
      `experienceSchedule.bookingId = al.id ${
        ((startDate || endDate) && expDateConditionText) ?? ''
      }`,
      dateCondition,
    );
    builder.leftJoinAndSelect(
      'al.trainingSchedule',
      'trainingSchedule',
      `trainingSchedule.bookingId = al.id ${
        ((startDate || endDate) && trDateConditionText) ?? ''
      }`,
      dateCondition,
    );

    builder.andWhere(
      new Brackets((qb) =>
        qb
          .where(
            new Brackets((nb) => {
              nb.where(
                `experienceSchedule.id IS NOT NULL ${
                  scheduleId
                    ? 'AND experienceSchedule.scheduleId = :scheduleId'
                    : ''
                } ${slotId ? 'AND experienceSchedule.slotId = :slotId' : ''}`,
                { scheduleId: scheduleId, slotId: slotId },
              );
            }),
          )
          .orWhere(
            new Brackets((nb) => {
              nb.where(
                `trainingSchedule.id IS NOT NULL ${
                  scheduleId
                    ? 'AND trainingSchedule.scheduleId = :scheduleId'
                    : ''
                } ${slotId ? 'AND trainingSchedule.slotId = :slotId' : ''}`,
                { scheduleId: scheduleId, slotId: slotId },
              );
            }),
          ),
      ),
    );
    if (companyId) {
      builder.andWhere('al.companyId = :companyId', { companyId });
    }
    if (isGstRegisteredVendor !== undefined) {
      builder.andWhere(
        `company.gstNumber IS ${isGstRegisteredVendor ? 'NOT' : ''} NULL`,
      );
    }

    if (fullName) {
      builder.andWhere(
        `CONCAT_WS(' ', user.firstName, user.lastName) ILIKE :fullname`,
        { fullname: `%${fullName.replace('$like', '')}%` },
      );
    }
    if (phoneNumber) {
      builder.andWhere(
        `CONCAT_WS('', al.countryCode, al.contactNumber) ILIKE :phoneNumber`,
        {
          phoneNumber: `%${removeSpecialCharacters(
            phoneNumber.replace('$like', ''),
          )}%`,
        },
      );
    }

    const totalCount = await builder.getCount();
    const bookings = await builder.getMany();

    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.bookingMapper.mapArrayAsync(
        bookings,
        Booking,
        BookingDto,
      ),
    };
  }

  async getAllBookingStatuses(): Promise<any> {
    return await this.bookingStatusRepository.findAll();
  }

  async updateBookingStatus(
    bookingIdOrNumber: string,
    updateRecord: UpdateBookingStatusDto,
    user: AuthPayload,
  ): Promise<string> {
    // Get booking status from master data
    const status = await this.bookingStatusRepository.findOneOrThrowError({
      where: { id: updateRecord.bookingStatusId },
    });

    //check if status is allowed for role
    if (!isBookingStatusAllowedForRole(user.active_role, status.name)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const condition: FindOptionsWhere<Booking> =
      getfilterBookingCondition(bookingIdOrNumber);
    // add filter condition for vendor company
    if (user.active_role === Role.VENDOR) {
      condition.companyId = user.active_companyId;
    }
    const booking = await this.bookingRepository.findOneOrThrowError({
      where: condition,
      select: {
        id: true,
        status: true,
        bookingNumber: true,
        assetType: true,
        assetName: true,
        userId: true,
        email: true,
        billingFirstName: true,
        user: { email: true },
      },
      relations: { user: true },
    });

    if (!isBookingStatusAllowedForUpdate(booking.status, status.name)) {
      throw new BadRequestException(`Update to ${status.name} not allowed.`);
    }

    // Get Booking Schedule Details
    const bookingSchedule = await this.getBookingSchedule(
      booking.id,
      booking.assetType,
    );
    const bookingStartTime = combineDateAndTime(
      bookingSchedule.startDate,
      bookingSchedule.startTime ?? DEFAULTS.SLOT_START_TIME,
    );
    if (
      [BookingStatusType.STARTED, BookingStatusType.COMPLETED].includes(
        status.name,
      ) &&
      bookingStartTime > getNow()
    ) {
      throw new BadRequestException(
        `Booking cannot be marked as ${status.name} before the start time`,
      );
    }

    // update and insert in parallel
    const [updatedBooking, bookingHistory] = await Promise.all([
      this.bookingRepository.update(
        { id: booking.id },
        { status: status.name, updatedById: user.id },
      ),
      this.bookingHistoryRepository.repo.insert({
        bookingId: booking.id,
        createdById: user.id,
        statusId: status.id,
        remarks: updateRecord.remarks,
        notify: updateRecord.notify,
      }),
    ]);

    if (status.name === BookingStatusType.COMPLETED) {
      // update trustCirclesCompleted for user
      await this.userRepository.repo.increment(
        { id: booking.userId },
        'trustCirclesCompleted',
        1,
      );

      if (updateRecord.notify) {
        // Send Email
        try {
          // Send Email to User
          EmailHelper.getInstance().sendUpdateBookingStatusMail(
            status.name,
            booking,
            bookingSchedule,
            [booking.email, booking.user.email],
            Role.CUSTOMER,
            false,
          );
        } catch (error) {
          console.log('Error sending email', error);
        }
      }
    }

    return MESSAGE_MAP.BOOKING_STATUS[status.name];
  }

  async updateBookingStatusAndCreateHistory(
    bookingId: string,
    userId: string,
    status: BookingStatusType,
    remarks?: string,
  ) {
    // 2. update booking status
    const updatedBooking = await this.bookingRepository.update(
      { id: bookingId },
      { status: status },
    );

    // 4. create booking history
    const bookingHistory = await this.createBookingHistory(userId, status);
    bookingHistory.bookingId = bookingId;
    bookingHistory.remarks = remarks;

    // 5. save booking history
    const bookingHistoryResult = await this.bookingHistoryRepository.save(
      bookingHistory,
    );
  }

  async getConfirmedBookings(
    scheduleIds: string[],
    assetType: AssetType,
  ): Promise<BookingExperienceSchedule[] | BookingTrainingSchedule[]> {
    let condition = {
      booking: {
        status: In([BookingStatusType.CONFIRMED, BookingStatusType.PENDING]),
      },
      schedule: { id: In(scheduleIds) },
    };
    let repository;
    if (assetType === AssetType.EXPERIENCE) {
      repository = this.bookingExperienceScheduleRepository;
    } else {
      repository = this.bookingTrainingScheduleRepository;
    }
    const bookingSchedule = await repository.findAll({
      where: condition,
      relations: { booking: true, schedule: true },
      select: {
        id: true,
        booking: { id: true, status: true, bookingNumber: true },
        schedule: { id: true, startDate: true, endDate: true },
      },
    });
    return bookingSchedule;
  }

  async updatePastUnmarkedBookings(data: SecretAuthDto) {
    if (data.appSecret !== this.appConfigService.secret) {
      throw new UnauthorizedException('Invalid request');
    }
    console.log('Schedular -> Updating past unmarked bookings');

    const process = await this.schedulerService.create(
      new SchedularProcess(
        SchedularProcessType.UPDATE_UNMARKED_BOOKINGS,
        'Updating Unmarked Bookings to No Show/Completed',
      ),
    );
    console.log(
      'Updating Unmarked Bookings - Process No:',
      process.processNumber,
    );
    let bookingsToUpdate: Booking[] = [];
    let description = '';
    try {
      const [trainingBookings, experienceBookings, statuses] =
        await Promise.all([
          this.getPastUnmarkedBookings(AssetType.TRAINING),
          this.getPastUnmarkedBookings(AssetType.EXPERIENCE),
          this.bookingStatusRepository.findAll({
            where: [
              { name: BookingStatusType.NO_SHOW },
              { name: BookingStatusType.COMPLETED },
            ],
          }),
        ]);

      const expiredStatusId = statuses.find(
        (status) => status.name === BookingStatusType.NO_SHOW,
      ).id;
      const completedStatusId = statuses.find(
        (status) => status.name === BookingStatusType.COMPLETED,
      ).id;

      bookingsToUpdate = [...trainingBookings, ...experienceBookings];
      if (bookingsToUpdate.length === 0) {
        description = 'No past unmarked bookings found';
      } else {
        await Promise.all([
          this.bookingRepository.saveMultiple(bookingsToUpdate),
          this.bookingHistoryRepository.repo.insert(
            bookingsToUpdate.map((booking) => ({
              bookingId: booking.id,
              statusId:
                booking.status === BookingStatusType.NO_SHOW
                  ? expiredStatusId
                  : completedStatusId,
              createdById: ADMIN_ID,
              remarks: 'Auto created by system',
            })),
          ),
        ]);
      }
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.COMPLETED,
        processDescription: description,
        processDetails: JSON.stringify({ bookingsToUpdate }),
      });
    } catch (e) {
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.FAILED,
        error: e.message,
        errorDetails: e.stack,
      });
    }
    return bookingsToUpdate;
  }
  async getPastUnmarkedBookings(assetType: AssetType): Promise<Booking[]> {
    let repository;
    if (assetType === AssetType.EXPERIENCE) {
      repository = this.bookingExperienceScheduleRepository;
    } else {
      repository = this.bookingTrainingScheduleRepository;
    }
    const bookingSchedule = await repository.findAll({
      where: [
        {
          booking: { status: BookingStatusType.CONFIRMED },
          endDate: LessThanOrEqual(yesterday()),
        },
        {
          booking: { status: BookingStatusType.STARTED },
          endDate: LessThanOrEqual(yesterday()),
        },
      ],
      relations: { booking: true },
      select: {
        id: true,
        endDate: true,
        booking: { id: true, status: true, bookingNumber: true },
      },
    });
    const bookingsToUpdate = bookingSchedule.flatMap((schedule) => {
      if (schedule.booking.status === BookingStatusType.CONFIRMED) {
        return {
          ...schedule.booking,
          status: BookingStatusType.NO_SHOW,
          total: undefined,
        } as Booking;
      } else {
        return {
          ...schedule.booking,
          status: BookingStatusType.COMPLETED,
          total: undefined,
        } as Booking;
      }
    });
    return bookingsToUpdate;
  }
}
