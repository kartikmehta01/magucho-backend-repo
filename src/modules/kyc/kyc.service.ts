import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  Between,
  Brackets,
  In,
  LessThan,
  Not,
  SelectQueryBuilder,
} from 'typeorm';
import { OrderServiceInterface } from './interfaces/order.service.interface';
import { CheckoutDto } from './dtos/checkout.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { BookingService } from '../booking/booking.service';
import { ProductRepository } from 'src/repositories/product.repository';
import { ProductScheduleRepository } from 'src/repositories/product-schedule.repository';
import {
  addDays,
  getDatesBetween,
  getfilterCondition,
} from 'src/common/helpers/string.helper';
import { ScheduleStatus } from 'src/common/types/schedule-status';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import {
  Booking,
  BookingExperienceOption,
  BookingExperienceSchedule,
  ExperienceCustomPrice,
  TrainingCustomPrice,
  ExperienceSchedule,
  Product,
  ProductBookingSchedule,
  ProductSchedule,
  TrainingSchedule,
  BookingTrainingSchedule,
  BookingTrainingOption,
  BookingHistory,
  Order,
  OrderHistory,
  Experience,
  Training,
  ExperienceCustomSlot,
  TrainingCustomSlot,
  SchedularProcess,
} from '../entities';
import { BookingRepository } from 'src/repositories/booking.repository';
import { AssetType } from 'src/common/types/asset.type';
import { ExperienceScheduleRepository } from 'src/repositories/experience-schedule.repository';
import { ExperiencePriceOptionRepository } from 'src/repositories/experience-price-options.repository';
import {
  CheckAvailabilityDto,
  PriceOption,
  PriceOptionRaw,
} from './dtos/checkAvailability.dto';
import { CheckoutTotalDto } from './dtos/checkout-total.dto';
import {
  CompanyRepository,
  ExperienceImagesRepository,
  ExperienceRepository,
  TrainingImagesRepository,
  TrainingRepository,
} from 'src/repositories';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { ExperienceCustomSlotRepository } from 'src/repositories/experience-custom-slot.repository';
import { TrainingPriceOptionRepository } from 'src/repositories/training-price-options.repository';
import { TrainingCustomSlotRepository } from 'src/repositories/training-custom-slot.repository';
import { TrainingScheduleRepository } from 'src/repositories/training-schedule.repository';
import { BookingStatusRepository } from 'src/repositories/booking-status.repository';
import {
  BookingStatusType,
  isBookingStatusAllowedForUpdate,
} from 'src/common/types/booking-status.type';
import { BookingTotalType } from 'src/common/types/booking-total.type';
import { TaxType } from 'src/common/types/tax-slab.type';
import { TaxSlabRepository } from 'src/repositories/tax-slab.repository';
import { OrderRepository } from 'src/repositories/order.repository';
import { OrderStatusType } from 'src/common/types/order-status.type';
import { RazorpayService } from '../razorpay/razorpay.service';
import { OrderHistoryRepository } from 'src/repositories/order-history.repository';
import { OrderHistoryDto } from './dtos/order-history.dto';
import { RazorPayResponseDto } from '../razorpay/dto/razor-pay-response.dto';
import { RPSuccessOrderPayload } from '../razorpay/dto/rp-success-order-response.dto';
import { RPFailedPaymentPayload } from '../razorpay/dto/rp-failed-payment-response.dto';
import { getPartialObject } from 'src/common/utility';
import { BookingServiceInterface } from '../booking/interfaces/booking.service.interface';
import { BookingTotal } from '../booking/entities/booking-total.entity';
import { BookingHistoryRepository } from 'src/repositories/booking-history.repository';
import {
  percentageToRate,
  rateToPercentage,
} from 'src/common/helpers/number.helper';
import { ListingStatus } from 'src/common/types/listing-status';
import { BookingTotalDto } from '../booking/dtos/booking-total.dto';
import {
  DEFAULTS,
  MAGUCHO,
  RATES,
  SCHEMA_VALIDATIONS,
} from 'src/common/constants';
import { PaymentStatusType } from 'src/common/types/payment-status.type';
import {
  get12HourFormat,
  getNow,
  getToday,
  timeToMilliseconds,
} from 'src/common/helpers/date-time.helper';
import { BookingExperienceScheduleRepository } from 'src/repositories/booking-experience-schedule.repository';
import { BookingExperienceOptionRepository } from 'src/repositories/booking-experience-option.repository';
import { BookingTrainingScheduleRepository } from 'src/repositories/booking-training-schedule.repository';
import { BookingTrainingOptionRepository } from 'src/repositories/booking-training-option.repository';
import { HtmlHelper } from '../../mails/html.helper';
import { PdfServiceInterface } from '../pdf/interfaces/pdf.service.interfaces';
import { TrainingRefundPolicyRepository } from 'src/repositories/training-refund-policy.repository';
import { BookingRefundPolicy } from '../booking/entities/booking-refund-policy.entity';
import { ExperienceRefundPolicyRepository } from 'src/repositories/experience-refund-policy.repository';
import { AssetRefundPolicy } from 'src/common/entities/asset-refund-policy.entity';
import { EmailHelper } from 'src/mails/email.helper';
import { ExperienceCustomPriceRepository } from 'src/repositories';
import { TrainingCustomPriceRepository } from 'src/repositories';
import { UserService } from '../user/users.service';
import { Role } from 'src/common/types/role';
import * as moment from 'moment-timezone';
import { BookingOption } from '../booking/entities/booking-option.entity';
import { Orders } from 'razorpay/dist/types/orders';
import { DynamicSection } from 'src/common/entities/dynamic-section.entity';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';
import { AppConfigService } from 'src/config/app/config.service';
import { SchedularServiceInterface } from '../schedular/interfaces/schedular.service.interface';
import {
  SchedularProcessStatus,
  SchedularProcessType,
} from 'src/common/types/schedular-process.type';
import { TrainingWaitlistRepository } from 'src/repositories/training-waitlist.repository';
import { ExperienceWaitlistRepository } from 'src/repositories/experience-waitlist.repository';

@Injectable()
export class OrderService implements OrderServiceInterface {
  constructor(
    private readonly appConfigService: AppConfigService,
    @Inject('BookingServiceInterface')
    private readonly bookingService: BookingServiceInterface,
    @Inject('PdfServiceInterface')
    private readonly pdfService: PdfServiceInterface,
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    private readonly productRepository: ProductRepository,
    private readonly productScheduleRepository: ProductScheduleRepository,
    private readonly experienceScheduleRepository: ExperienceScheduleRepository,
    private readonly experienceImagesRepository: ExperienceImagesRepository,
    private readonly experienceWaitlistRepository: ExperienceWaitlistRepository,
    private readonly experienceCustomSlotRepository: ExperienceCustomSlotRepository,
    private readonly trainingScheduleRepository: TrainingScheduleRepository,
    private readonly trainingCustomSlotRepository: TrainingCustomSlotRepository,
    private readonly trainingImagesRepository: TrainingImagesRepository,
    private readonly trainingWaitlistRepository: TrainingWaitlistRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly bookingStatusRepository: BookingStatusRepository,
    private readonly companyRepository: CompanyRepository,
    private readonly taxSlabRepository: TaxSlabRepository,
    private readonly orderRepository: OrderRepository,
    private readonly razorpayService: RazorpayService,
    private readonly orderHistoryRepository: OrderHistoryRepository,
    private readonly bookingExperienceScheduleRepository: BookingExperienceScheduleRepository,
    private readonly bookingExperienceOptionRepository: BookingExperienceOptionRepository,
    private readonly bookingTrainingScheduleRepository: BookingTrainingScheduleRepository,
    private readonly bookingTrainingOptionRepository: BookingTrainingOptionRepository,
    private readonly trainingRepository: TrainingRepository,
    private readonly experienceRepository: ExperienceRepository,
    private readonly trainingRefundPolicyRepository: TrainingRefundPolicyRepository,
    private readonly experienceRefundPolicyRepository: ExperienceRefundPolicyRepository,
    private readonly experienceCustomPriceRepository: ExperienceCustomPriceRepository,
    private readonly trainingCustomPriceRepository: TrainingCustomPriceRepository,
    @InjectMapper() private readonly checkoutMapper: Mapper,
    @InjectMapper() private readonly bookingMapper: Mapper,
    @Inject('SchedularServiceInterface')
    private readonly schedulerService: SchedularServiceInterface,
  ) {}

  async getOrderHistory(orderId: string, user: AuthPayload): Promise<any> {
    const orderHistory = await this.orderHistoryRepository.findAll({
      where: { orderId },
      select: {
        bookingHistory: { bookingId: true },
        createdBy: { email: true, firstName: true, lastName: true },
      },
      relations: { bookingHistory: true, createdBy: true },
      order: { createdAt: 'DESC' },
    });

    const mappedOrderHistory = await this.checkoutMapper.mapArrayAsync(
      orderHistory,
      OrderHistory,
      OrderHistoryDto,
    );

    return mappedOrderHistory;
  }

  async checkout(user: AuthPayload, data: CheckoutDto) {
    let result;
    switch (data.assetType) {
      case AssetType.PRODUCT:
        result = this.createProductBooking(user, data);
        break;
      case AssetType.EXPERIENCE:
        result = this.createExperienceBooking(user.id, data);
        break;
      case AssetType.TRAINING:
        result = this.createTrainingBooking(user.id, data);
        break;
    }
    return result;
  }

  async checkAvailabilty(data: CheckAvailabilityDto) {
    let result: CheckoutTotalDto;
    switch (data.assetType) {
      case AssetType.EXPERIENCE:
        result = await this.checkExperienceAvailabilty(data);
        break;
      case AssetType.TRAINING:
        result = await this.checkTrainingAvailabilty(data);
        break;
    }
    if (
      result &&
      result.taxAmount + result.subTotal > Number(DEFAULTS.TRANSACTION_LIMIT)
    ) {
      throw new BadRequestException(
        `Order amount exceeds transaction limit (₹ ${DEFAULTS.TRANSACTION_LIMIT}/-)`,
      );
    }
    return result;
  }

  transformResult = (result: ProductSchedule[]): any[] => {
    const transformedData: any[] = [];
    result.forEach((schedule) => {
      const foundProduct = transformedData.find(
        (data) => data.id === schedule.productId,
      );
      if (foundProduct) {
        foundProduct.schedules.push(schedule);
      } else {
        const product = { ...schedule.product, schedules: [schedule] };
        transformedData.push(product);
      }
    });
    return transformedData;
  };

  checkProductAvailability = (
    data: CheckoutDto,
    products: Product[],
  ): boolean => {
    const productCartItems = data.products;
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    let isAvailable = true;
    for (let i = 0; i < productCartItems.length; i++) {
      const product = products.find(
        (product) => product.slug === productCartItems[i].slug,
      );
      if (!product) {
        return false;
      }
    }
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const begin = addDays(startDate, -product.deliveryTime);
      const end = addDays(endDate, product.turnAround);
      const isFound = getDatesBetween(begin, end).every((date) => {
        const schedule = product.schedule.find(
          (sche) =>
            new Date(sche.date).toDateString() ===
              new Date(date).toDateString() &&
            sche.status === ScheduleStatus.AVAILABLE &&
            sche.bookedQuantity + productCartItems[i].quantity <=
              product.quantity,
        );
        return !!schedule;
      });
      if (!isFound) {
        return false;
      }
    }
    return isAvailable;
  };

  private async createProductBooking(user: AuthPayload, data: CheckoutDto) {
    const base = new BaseFilterDto<Product>();
    base.relations = {
      schedule: true,
    };
    base.where[
      "schedule.date$gte(CAST($val AS DATE) - INTERVAL '1 day' * al.delivery_time)"
    ] = data.startDate;
    base.where[
      "schedule.date$lte(CAST($val AS DATE) + INTERVAL '1 day' * al.turn_around)"
    ] = data.endDate;
    base.where['schedule.status'] = ScheduleStatus.AVAILABLE;
    base.where['al.slug'] = data.products.map((product) => product.slug);
    const result: Product[] = await this.productRepository
      .advanceFilterBuilder(base)
      .getMany();
    const scheduleIdList = result.flatMap((product) =>
      product.schedule.map((schedule) => schedule.id),
    );
    let isAvailable = this.checkProductAvailability(data, result);
    if (isAvailable) {
      const qubuilder = this.productScheduleRepository.repo
        .createQueryBuilder('al')
        .leftJoin('products', 'product', 'product.id = al.product_id')
        .addSelect('product.slug', 'slug')
        .where(`al.id IN(:...scheduleIds)`, {
          scheduleIds: scheduleIdList,
        })
        .andWhere(
          new Brackets((qb) => {
            data.products.forEach((product) => {
              const key = product.slug.replace(/-/g, '.');
              console.log('key: ', key);
              return qb.orWhere(
                new Brackets((ib) => {
                  ib.where(`product.slug = :${key}`, {
                    [`${key}`]: product.slug,
                  }).andWhere(
                    `al.booked_quantity + :${key}.quantity > product.quantity`,
                    { [`${key}.quantity`]: product.quantity },
                  );
                }),
              );
            });
          }),
        )
        .select('COUNT(*)', 'count')
        .addSelect(`:qy`, 'req')
        .setParameter('qy', JSON.stringify(data.products));

      let [query, params] = qubuilder.getQueryAndParameters();
      const cte = `${query.replace(
        'SELECT',
        'update product_schedule set booked_quantity = booked_quantity + "inn"."quantity" from (WITH cte AS (SELECT',
      )}) SELECT specs.quantity,count,"ps"."id" as "sid" from cte, json_to_recordset(JSON(cte.req)) AS specs(slug text, quantity integer)JOIN "products" "product" ON  "product"."slug" = "specs"."slug" Join "product_schedule" "ps" on "product"."id" = "ps"."product_id") as "inn" where product_schedule.id = "inn"."sid" AND "inn"."count" =0 AND  product_schedule.id IN(${scheduleIdList
        .map((id) => "'" + id + "'")
        .join(',')})`;
      const query2 = await this.productScheduleRepository.repo.query(
        cte,
        params,
      );
      isAvailable = query2[1] > 0;
    }
    if (!isAvailable) {
      throw new BadRequestException('Item(s) not available');
    }
    const productName =
      result.length > 1 ? 'Multiple Products' : result[0].name;
    const booking = new Booking(user.id, AssetType.PRODUCT, productName);
    const bs = result.flatMap((product) =>
      product.schedule.map((schedule) => {
        const startDate = new Date(data.startDate);
        const endDate = new Date(data.endDate);
        const quantity = data.products.find(
          (item) => item.slug === product.slug,
        ).quantity;
        const isFound = getDatesBetween(startDate, endDate).find(
          (date) =>
            new Date(schedule.date).toDateString() ===
            new Date(date).toDateString(),
        );
        const dayPrice = isFound
          ? Number(product.basePrice) //+ Number(schedule.addOnPrice)
          : 0;
        booking.total += dayPrice * quantity;
        return new ProductBookingSchedule(schedule.id, dayPrice, quantity);
      }),
    );
    booking.productBookingSchedule = bs;
    const createdBooking = await this.bookingRepository.createWithAudit(
      booking,
      user.id,
    );
    const bookingResult = await this.bookingRepository.repo.save(
      createdBooking,
    );

    return bookingResult;
  }

  async checkExperienceAvailabilty(
    data: CheckAvailabilityDto,
    schedule: ExperienceSchedule = null,
    slotOption: ExperienceCustomSlot = null,
    experience: Experience = null,
  ): Promise<CheckoutTotalDto> {
    if (!schedule) {
      [schedule, slotOption, experience] = await Promise.all([
        this.experienceScheduleRepository.findOne({
          where: {
            id: data.scheduleId,
            experienceId: data.assetId,
          },
          select: {
            id: true,
            status: true,
            experienceId: true,
            startDate: true,
            endDate: true,
          },
        }),
        this.experienceCustomSlotRepository.findOne({
          where: { id: data.slotId },
          select: {
            id: true,
            status: true,
            quantity: true,
            bookedQuantity: true,
            startTime: true,
            endTime: true,
            scheduleId: true,
            isAllDay: true,
            priceOptions: { id: true, isActive: true },
          },
          relations: { priceOptions: true },
        }),
        this.experienceRepository.findOne({
          where: { id: data.assetId },
          select: { id: true, status: true },
        }),
      ]);
    }

    const priceNotAvailable = data.options.some((option) =>
      slotOption.priceOptions.find(
        (po) => po.id === option.customPriceId && !po.isActive,
      ),
    );
    const requiredQuantity = data.options.reduce(
      (total, option) => total + option.quantity,
      0,
    );

    if (
      !schedule ||
      schedule.status !== ScheduleStatus.AVAILABLE ||
      !slotOption ||
      slotOption.status !== ScheduleStatus.AVAILABLE ||
      slotOption.quantity - slotOption.bookedQuantity < requiredQuantity ||
      priceNotAvailable
    ) {
      throw new BadRequestException('Experience not available');
    }

    const startDateTime = moment(
      `${schedule.startDate} ${slotOption.startTime}`,
    ).toDate();
    const startDate = moment(schedule.startDate).toDate().getTime();
    const now = getNow();

    if (
      (now > startDateTime &&
        !(slotOption.isAllDay && startDate === getToday().getTime())) ||
      experience.status !== ListingStatus.PUBLISHED
    ) {
      throw new BadRequestException('Experience not available');
    }

    const customPriceIds = data.options.map((option) => option.customPriceId);

    const [options, image] = await Promise.all([
      this.experienceCustomPriceRepository.findAll({
        where: { id: In(customPriceIds) },
        select: {
          id: true,
          price: true,
          priceOptionId: true,
          priceOption: { name: true },
        },
        relations: { priceOption: true },
        withDeleted: true,
      }),
      this.experienceImagesRepository.findOne({
        where: { experienceId: schedule.experienceId, isPrimary: true },
        select: {
          id: true,
          publicUrl: true,
          experience: {
            id: true,
            name: true,
            shortDescription: true,
            companyId: true,
            taxSlabId: true,
            commission: true,
            primaryLocation: { state: true },
          },
        },
        relations: { experience: { primaryLocation: true } },
      }),
    ]);

    data.options.forEach((opt) => {
      const match = options.find((item) => item.id === opt.customPriceId);
      opt.customPrice = match.price;
      opt.name = match.priceOption.name;
    });

    const subTotal = data.options.reduce(
      (total, option) => total + option.quantity * Number(option.customPrice),
      0,
    );
    const { taxAmount, taxRate } = await this.calculateTaxAmount(
      image.experience.taxSlabId,
      subTotal,
    );

    const total: CheckoutTotalDto = {
      name: image?.experience.name,
      companyId: image.experience.companyId,
      locationState: image.experience.primaryLocation.state,
      taxSlabId: image.experience.taxSlabId,
      commissionRate: percentageToRate(image.experience.commission),
      primaryImageUrl: image.publicUrl,
      shortDescription: image.experience.shortDescription,
      subTotal: subTotal,
      taxAmount: taxAmount,
      taxRate: taxRate,
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      startTime: slotOption.startTime,
      endTime: slotOption.endTime,
      options: data.options,
      totalQuantity: requiredQuantity,
    };

    await this.calculateBookingTotal(total);

    return total;
  }

  async createExperienceBooking(userId: string, data: CheckoutDto) {
    const [schedule, slotOption, experience, priceOptions] = await Promise.all([
      this.experienceScheduleRepository.findOne({
        where: {
          id: data.scheduleId,
          experienceId: data.assetId,
        },
        select: {
          id: true,
          status: true,
          experienceId: true,
          startDate: true,
          endDate: true,
        },
      }),
      this.experienceCustomSlotRepository.findOne({
        where: { id: data.slotId },
        select: {
          id: true,
          quantity: true,
          status: true,
          bookedQuantity: true,
          startTime: true,
          endTime: true,
          scheduleId: true,
          isAllDay: true,
        },
        lock: { mode: 'pessimistic_write' },
      }),
      this.experienceRepository.findOne({
        where: { id: data.assetId },
        select: {
          id: true,
          status: true,
          isRefundable: true,
          refundRemarks: true,
          shortDescription: true,
        },
      }),
      this.experienceCustomPriceRepository.findAll({
        where: { slotId: data.slotId },
        select: { id: true, isActive: true },
      }),
    ]);

    slotOption.priceOptions = priceOptions;

    const total = await this.checkExperienceAvailabilty(
      data,
      schedule,
      slotOption,
      experience,
    );
    if (!total) {
      throw new BadRequestException('Experience not available');
    }

    // create booking
    const booking = {
      ...(await this.checkoutMapper.mapAsync(data, CheckoutDto, Booking)),
      userId,
      assetType: AssetType.EXPERIENCE,
      assetName: total.name,
      companyId: total.companyId,
      total: total.subTotal + total.taxAmount,
      netCommission:
        total.subTotal * total.commissionRate * (1 + RATES.COMMISSION_TAX_RATE),
      netPgFee:
        (total.subTotal + total.taxAmount) *
        RATES.PG_FEE_RATE *
        (1 + RATES.PG_FEE_TAX_RATE),
      createdById: userId,
      invoiceDate: moment(
        moment(schedule.endDate).valueOf() +
          timeToMilliseconds(this.appConfigService.invoiceDuration, 'h'),
      ).toDate(),
      shortDescription: experience.shortDescription,
    } as Booking;

    // schedule.slotOptions = [slotOption];
    // TODO: should we keep this commission tax rate in constants or database??
    // TODO: add net pgFee later after order payment divided equally into all bookings

    // create experience schedule and options
    // create booking total
    [
      booking.experienceSchedule,
      booking.experienceOptions,
      booking.bookingTotal,
    ] = await Promise.all([
      this.checkoutMapper.mapAsync(
        slotOption,
        ExperienceCustomSlot,
        BookingExperienceSchedule,
      ),
      this.checkoutMapper.mapArrayAsync(
        data.options,
        PriceOption,
        BookingExperienceOption,
      ),
      this.bookingMapper.mapArrayAsync(
        total.totals,
        BookingTotalDto,
        BookingTotal,
      ),
    ]);
    booking.experienceSchedule.startDate = schedule.startDate;
    booking.experienceSchedule.endDate = schedule.endDate;
    booking.experienceSchedule.quantity = total.totalQuantity;
    booking.refundRemarks = experience.isRefundable
      ? experience.refundRemarks
      : 'No Refunds will be issued for Cancellations.';

    // Do in Parallel
    // create booking refund policy
    // create booking history
    const [bookingRefundPolicies, bookingHistory] = await Promise.all([
      this.createBookingRefundPolicy(
        schedule.experienceId,
        AssetType.EXPERIENCE,
      ),
      this.createBookingHistory(userId),
    ]);

    booking.refundPolicies = bookingRefundPolicies;
    booking.history = [bookingHistory];

    // create razorpay order
    let paymentOrder: Orders.RazorpayOrder;
    //TODO: add try catch block and admin notification
    try {
      paymentOrder = await this.razorpayService.createOrder(
        booking.total,
        booking.bookingNumber,
      );
    } catch (error) {
      console.log('error', error);
      throw new BadRequestException(
        `Order failed - ${error?.error?.description ?? 'Something went wrong'}`,
      );
    }

    // create order
    const order = new Order();

    order.pgOrderId = paymentOrder.id;
    order.status = OrderStatusType.CREATED;
    order.subTotal = total.subTotal;
    order.taxAmount = total.taxAmount;
    order.commissionAmount = total.subTotal * total.commissionRate;
    order.total = total.subTotal + total.taxAmount;
    order.netPgFee =
      (total.subTotal + total.taxAmount) *
      RATES.PG_FEE_RATE *
      (1 + RATES.PG_FEE_TAX_RATE);
    order.expireAt = moment(
      getNow().valueOf() +
        timeToMilliseconds(
          SCHEMA_VALIDATIONS.ORDER_EXPIRY_DURATION.value,
          SCHEMA_VALIDATIONS.ORDER_EXPIRY_DURATION.timeFormat as
            | 'm'
            | 'h'
            | 'd',
        ),
    ).toDate();
    order.bookings = [booking];

    // TODO : Try to make maximum calls in parallel
    // Save order
    // Update Inventory --> slot booked quantity
    // Remove User from Waitlist

    const [orderResult] = await Promise.all([
      this.orderRepository.save(order),
      this.experienceCustomSlotRepository.increment(
        { id: slotOption.id },
        'bookedQuantity',
        total.totalQuantity,
      ),
      this.experienceWaitlistRepository.deleteByCondition({
        experienceSlotId: slotOption.id,
        userId: userId,
      }),
    ]);

    return {
      bookingNumber: orderResult.bookings[0].bookingNumber,
      pgOrderId: paymentOrder.id,
      orderId: orderResult.id,
      amount: paymentOrder.amount_due / 100,
      expiresAt: order.expireAt,
    };
  }

  async checkTrainingAvailabilty(
    data: CheckAvailabilityDto,
    schedule: TrainingSchedule = null,
    slotOption: TrainingCustomSlot = null,
    training: Training = null,
  ): Promise<CheckoutTotalDto> {
    if (!schedule) {
      [schedule, slotOption, training] = await Promise.all([
        this.trainingScheduleRepository.findOne({
          where: {
            id: data.scheduleId,
            trainingId: data.assetId,
          },
          select: {
            id: true,
            status: true,
            trainingId: true,
            startDate: true,
            endDate: true,
          },
        }),
        this.trainingCustomSlotRepository.findOne({
          where: { id: data.slotId },
          select: {
            id: true,
            status: true,
            quantity: true,
            bookedQuantity: true,
            startTime: true,
            endTime: true,
            scheduleId: true,
            isAllDay: true,
            priceOptions: { id: true, isActive: true },
          },
          relations: { priceOptions: true },
        }),
        this.trainingRepository.findOne({
          where: { id: data.assetId },
          select: { id: true, status: true },
        }),
      ]);
    }

    const priceNotAvailable = data.options.some((option) =>
      slotOption.priceOptions.find(
        (po) => po.id === option.customPriceId && !po.isActive,
      ),
    );
    const requiredQuantity = data.options.reduce(
      (total, option) => total + option.quantity,
      0,
    );

    if (
      !schedule ||
      schedule.status !== ScheduleStatus.AVAILABLE ||
      !slotOption ||
      slotOption.status !== ScheduleStatus.AVAILABLE ||
      slotOption.quantity - slotOption.bookedQuantity < requiredQuantity ||
      priceNotAvailable
    ) {
      throw new BadRequestException('Training not available');
    }

    const startDateTime = moment(
      `${schedule.startDate} ${slotOption.startTime}`,
    ).toDate();
    const startDate = moment(schedule.startDate).toDate().getTime();
    const now = getNow();

    if (
      (now > startDateTime &&
        !(slotOption.isAllDay && startDate === getToday().getTime())) ||
      training.status !== ListingStatus.PUBLISHED
    ) {
      throw new BadRequestException('Training not available');
    }

    const customPriceIds = data.options.map((option) => option.customPriceId);

    const [options, image] = await Promise.all([
      this.trainingCustomPriceRepository.findAll({
        where: { id: In(customPriceIds) },
        select: {
          id: true,
          price: true,
          priceOptionId: true,
          priceOption: { name: true },
        },
        relations: { priceOption: true },
        withDeleted: true,
      }),
      this.trainingImagesRepository.findOne({
        where: { trainingId: schedule.trainingId, isPrimary: true },
        select: {
          id: true,
          publicUrl: true,
          training: {
            id: true,
            name: true,
            shortDescription: true,
            companyId: true,
            taxSlabId: true,
            commission: true,
            primaryLocation: { state: true },
          },
        },
        relations: { training: { primaryLocation: true } },
      }),
    ]);

    data.options.forEach((opt) => {
      const match = options.find((item) => item.id === opt.customPriceId);
      opt.customPrice = match.price;
      opt.name = match.priceOption.name;
    });

    const subTotal = data.options.reduce(
      (total, option) => total + option.quantity * Number(option.customPrice),
      0,
    );
    const { taxAmount, taxRate } = await this.calculateTaxAmount(
      image.training.taxSlabId,
      subTotal,
    );

    const total: CheckoutTotalDto = {
      name: image?.training.name,
      companyId: image.training.companyId,
      locationState: image.training.primaryLocation.state,
      taxSlabId: image.training.taxSlabId,
      commissionRate: percentageToRate(image.training.commission),
      primaryImageUrl: image.publicUrl,
      shortDescription: image.training.shortDescription,
      subTotal: subTotal,
      taxAmount: taxAmount,
      taxRate: taxRate,
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      startTime: slotOption.startTime,
      endTime: slotOption.endTime,
      options: data.options,
      totalQuantity: requiredQuantity,
    };

    await this.calculateBookingTotal(total);

    return total;
  }

  async createTrainingBooking(userId: string, data: CheckoutDto) {
    const [schedule, slotOption, training, priceOptions] = await Promise.all([
      this.trainingScheduleRepository.findOne({
        where: {
          id: data.scheduleId,
          trainingId: data.assetId,
        },
        select: {
          id: true,
          status: true,
          trainingId: true,
          startDate: true,
          endDate: true,
        },
      }),
      this.trainingCustomSlotRepository.findOne({
        where: { id: data.slotId },
        select: {
          id: true,
          status: true,
          quantity: true,
          bookedQuantity: true,
          startTime: true,
          endTime: true,
          scheduleId: true,
          isAllDay: true,
        },
        lock: { mode: 'pessimistic_write' },
      }),
      this.trainingRepository.findOne({
        where: { id: data.assetId },
        select: {
          id: true,
          status: true,
          isRefundable: true,
          refundRemarks: true,
          shortDescription: true,
        },
      }),
      this.trainingCustomPriceRepository.findAll({
        where: { slotId: data.slotId },
        select: { id: true, isActive: true },
      }),
    ]);

    slotOption.priceOptions = priceOptions;

    const total = await this.checkTrainingAvailabilty(
      data,
      schedule,
      slotOption,
      training,
    );
    if (!total) {
      throw new BadRequestException('Training not available');
    }

    // create booking
    const booking = {
      ...(await this.checkoutMapper.mapAsync(data, CheckoutDto, Booking)),
      userId,
      assetType: AssetType.TRAINING,
      assetName: total.name,
      companyId: total.companyId,
      total: total.subTotal + total.taxAmount,
      netCommission:
        total.subTotal * total.commissionRate * (1 + RATES.COMMISSION_TAX_RATE),
      netPgFee:
        (total.subTotal + total.taxAmount) *
        RATES.PG_FEE_RATE *
        (1 + RATES.PG_FEE_TAX_RATE),
      createdById: userId,
      invoiceDate: moment(
        moment(schedule.endDate).valueOf() +
          timeToMilliseconds(this.appConfigService.invoiceDuration, 'h'),
      ).toDate(),
      shortDescription: training.shortDescription,
    } as Booking;

    // schedule.slotOptions = [slotOption];
    // TODO: should we keep this commission tax rate in constants or database??
    // TODO: add net pgFee later after order payment divided equally into all bookings

    // create training schedule and options
    // create booking total
    [booking.trainingSchedule, booking.trainingOptions, booking.bookingTotal] =
      await Promise.all([
        this.checkoutMapper.mapAsync(
          slotOption,
          TrainingCustomSlot,
          BookingTrainingSchedule,
        ),
        this.checkoutMapper.mapArrayAsync(
          data.options,
          PriceOption,
          BookingTrainingOption,
        ),
        this.bookingMapper.mapArrayAsync(
          total.totals,
          BookingTotalDto,
          BookingTotal,
        ),
      ]);
    booking.trainingSchedule.startDate = schedule.startDate;
    booking.trainingSchedule.endDate = schedule.endDate;
    booking.trainingSchedule.quantity = total.totalQuantity;
    booking.refundRemarks = training.isRefundable
      ? training.refundRemarks
      : 'No Refunds will be issued for Cancellations.';

    // Do in Parallel
    // create booking refund policy
    // create booking history
    const [bookingRefundPolicies, bookingHistory] = await Promise.all([
      this.createBookingRefundPolicy(schedule.trainingId, AssetType.TRAINING),
      this.createBookingHistory(userId),
    ]);

    booking.refundPolicies = bookingRefundPolicies;
    booking.history = [bookingHistory];

    // create razorpay order
    let paymentOrder: Orders.RazorpayOrder;
    //TODO: add try catch block and admin notification
    try {
      paymentOrder = await this.razorpayService.createOrder(
        booking.total,
        booking.bookingNumber,
      );
    } catch (error) {
      console.log('error', error);
      throw new BadRequestException(
        `Order failed - ${error.error.description}`,
      );
    }

    // create order
    const order = new Order();

    order.pgOrderId = paymentOrder.id;
    order.status = OrderStatusType.CREATED;
    order.subTotal = total.subTotal;
    order.taxAmount = total.taxAmount;
    order.commissionAmount = total.subTotal * total.commissionRate;
    order.total = total.subTotal + total.taxAmount;
    order.netPgFee =
      (total.subTotal + total.taxAmount) *
      RATES.PG_FEE_RATE *
      (1 + RATES.PG_FEE_TAX_RATE);
    order.expireAt = moment(
      getNow().valueOf() +
        timeToMilliseconds(
          SCHEMA_VALIDATIONS.ORDER_EXPIRY_DURATION.value,
          SCHEMA_VALIDATIONS.ORDER_EXPIRY_DURATION.timeFormat as
            | 'm'
            | 'h'
            | 'd',
        ),
    ).toDate();
    order.bookings = [booking];

    // TODO : Try to make maximum calls in parallel
    // Save Order
    // Update Inventory --> slot booked quantity
    // Remove User from Waitlist

    const [orderResult] = await Promise.all([
      this.orderRepository.save(order),
      this.trainingCustomSlotRepository.increment(
        { id: slotOption.id },
        'bookedQuantity',
        total.totalQuantity,
      ),
      this.trainingWaitlistRepository.deleteByCondition({
        trainingSlotId: slotOption.id,
        userId: userId,
      }),
    ]);

    return {
      bookingNumber: orderResult.bookings[0].bookingNumber,
      pgOrderId: paymentOrder.id,
      orderId: orderResult.id,
      amount: paymentOrder.amount_due / 100,
      expiresAt: order.expireAt,
    };
  }

  async createBookingRefundPolicy(assetId: string, assetType: AssetType) {
    let refundPolicies: AssetRefundPolicy[];
    switch (assetType) {
      case AssetType.EXPERIENCE:
        refundPolicies = await this.experienceRefundPolicyRepository.findAll({
          where: { experienceId: assetId },
          select: {
            value: true,
            days: true,
            hours: true,
            order: true,
            id: true,
          },
          order: { order: 'ASC' },
        });
        break;
      case AssetType.TRAINING:
        refundPolicies = await this.trainingRefundPolicyRepository.findAll({
          where: { trainingId: assetId },
          select: {
            value: true,
            days: true,
            hours: true,
            order: true,
            id: true,
          },
          order: { order: 'ASC' },
        });
        break;
    }

    return refundPolicies.map((policy) => {
      return {
        value: policy.value,
        days: policy.days,
        hours: policy.hours,
        order: policy.order,
      } as BookingRefundPolicy;
    });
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

  calculateTaxType(billFromState: string, billToState: string) {
    if (billFromState.toLowerCase() === billToState.toLowerCase()) {
      return [TaxType.CGST, TaxType.SGST];
    }
    return [TaxType.IGST];
  }

  async calculateTaxAmount(taxSlabId: string, subTotal: number) {
    const taxSlab = await this.taxSlabRepository.findOne({
      where: { id: taxSlabId },
      select: { id: true, value: true },
    });
    return {
      taxAmount: subTotal * taxSlab.value,
      taxRate: taxSlab.value,
    };
  }

  async calculateBookingTotal(total: CheckoutTotalDto) {
    const bookingTotal = [
      {
        type: BookingTotalType.SUB_TOTAL,
        description: 'Sub Total',
        amount: total.subTotal,
        billerId: total.companyId,
      } as BookingTotalDto,
      {
        type: BookingTotalType.COMMISSION,
        description: 'Commission',
        rate: total.commissionRate,
        amount: total.subTotal * total.commissionRate,
        billerId: MAGUCHO.COMPANY_ID,
      } as BookingTotalDto,
      {
        type: BookingTotalType.COMMISSION_TAX,
        description: 'Commission Tax',
        rate: RATES.COMMISSION_TAX_RATE,
        amount:
          total.subTotal * total.commissionRate * RATES.COMMISSION_TAX_RATE,
        billerId: MAGUCHO.COMPANY_ID,
      } as BookingTotalDto,
      {
        type: BookingTotalType.PG_FEE,
        description: 'Payment Gateway Fee',
        rate: RATES.PG_FEE_RATE,
        amount: (total.subTotal + total.taxAmount) * RATES.PG_FEE_RATE,
        billerId: MAGUCHO.COMPANY_ID,
      } as BookingTotalDto,
      {
        type: BookingTotalType.PG_FEE_TAX,
        description: 'Payment Gateway Fee Tax',
        rate: RATES.PG_FEE_TAX_RATE,
        amount:
          (total.subTotal + total.taxAmount) *
          RATES.PG_FEE_RATE *
          RATES.PG_FEE_TAX_RATE,
      } as BookingTotalDto,
    ];

    // calculate tax type

    // 1. find company address from company id
    const company = await this.companyRepository.findOne({
      where: { id: total.companyId },
      select: {
        id: true,
        gstNumber: true,
        addresses: { id: true, state: true, isVerified: true },
      },
      relations: { addresses: true },
    });
    console.log('company: ', company);

    let billFromState: string;
    let billerId: string;
    if (company.gstNumber) {
      billFromState = company.addresses.find((addr) => addr.isVerified).state;
      billerId = company.id;

      // Add TCS in booking total
      bookingTotal.push({
        type: BookingTotalType.TCS,
        description: 'Tax Collected at Source',
        rate: RATES.TCS_RATE,
        amount: total.subTotal * RATES.TCS_RATE,
        billerId: MAGUCHO.COMPANY_ID,
      } as BookingTotalDto);
    } else {
      // Use Magucho as biller
      billFromState = MAGUCHO.STATE;
      billerId = MAGUCHO.COMPANY_ID;
    }

    // 2. use asset location state for bill to state
    const taxes = this.calculateTaxType(billFromState, total.locationState);

    taxes.forEach((tax) => {
      bookingTotal.push({
        type: BookingTotalType.TAX,
        description: tax,
        rate: total.taxRate / taxes.length,
        amount: total.taxAmount / taxes.length,
        billerId: billerId,
      } as BookingTotalDto);
    });

    total.totals = bookingTotal;
  }

  //Validate and update order/booking from webhook
  async validateAndUpdateOrder(data: any, signature: string) {
    try {
      const isValid = this.razorpayService.validateWebhook(data, signature);
      //if isValid is true update order and booking details
      console.log(
        `webhook request -> isValid: ${isValid} \n data: ${JSON.stringify(
          data,
        )}`,
      );

      if (!isValid) {
        throw new BadRequestException('Invalid Signature');
      }

      const razorpayResponse: RazorPayResponseDto = data;

      switch (razorpayResponse.event) {
        case 'order.paid':
          await this.updateOrderOnSuccess(
            razorpayResponse.payload as RPSuccessOrderPayload,
          );
          break;
        case 'payment.failed':
          await this.updateOrderOnFailure(
            razorpayResponse.payload as RPFailedPaymentPayload,
          );
          break;
      }
    } catch (error) {
      console.log('Error in validateAndUpdateOrder: ', error);
      throw new BadRequestException('something went wrong');
    }
  }

  async updateOrderOnSuccess(payload: RPSuccessOrderPayload) {
    const pgOrderId = payload.order.entity.id;

    const order = await this.orderRepository.findOne({
      where: { pgOrderId },
      select: {
        id: true,
        status: true,
        bookings: {
          id: true,
          bookingNumber: true,
          userId: true,
        },
      },
      relations: { bookings: true },
    });

    if (!order) {
      return;
    }

    // 1. update order status
    const updatedOrder = await this.orderRepository.update(
      { pgOrderId },
      {
        status: OrderStatusType.PAID,
        netPgFee: payload.payment.entity.fee,
        paymentMethod: payload.payment.entity.method,
      },
    );

    const orderId = order.id;

    // 2. update booking status AND payment status
    const updatedBooking = await this.bookingRepository.update(
      { orderId },
      {
        status: BookingStatusType.CONFIRMED,
        paymentStatus: PaymentStatusType.COMPLETED,
        basePath: `user/${order.bookings[0].userId}/booking/`,
        fileName: `${order.bookings[0].bookingNumber}.pdf`,
      },
    );

    const orderHistory = new OrderHistory();

    // 3. create booking history
    orderHistory.bookingHistory = await this.createBookingHistory(
      order.bookings[0].userId,
      BookingStatusType.CONFIRMED,
    );
    orderHistory.bookingHistory.bookingId = order.bookings[0].id;

    // 4. create order history
    orderHistory.orderId = orderId;
    orderHistory.pgPaymentId = payload.payment.entity.id;
    orderHistory.status = OrderStatusType.PAID;
    orderHistory.createdById = order.bookings[0].userId;
    orderHistory.paymentAmount = payload.payment.entity.amount / 100;
    orderHistory.metaData = getPartialObject(payload.payment.entity, [
      'acquirer_data',
      'method',
      'bank',
      'wallet',
      'vpa',
      'notes',
      'fee',
      'tax',
    ]);

    // 5. save order history and booking history
    const orderHistoryResult = await this.orderHistoryRepository.save(
      orderHistory,
    );

    // 6. Create Booking PDF
    const pdf = await this.createBookingPdf(
      order.bookings[0].id,
      payload.payment.entity.method,
    );

    return;
  }

  async updateOrderOnFailure(payload: RPFailedPaymentPayload) {
    const pgOrderId = payload.payment.entity.order_id;

    const order = await this.orderRepository.findOne({
      where: { pgOrderId },
      select: {
        id: true,
        status: true,
        bookings: {
          id: true,
          bookingNumber: true,
          userId: true,
        },
      },
      relations: { bookings: true },
    });

    if (!order) {
      return;
    }

    // 1. update order status
    const updatedOrder = await this.orderRepository.update(
      { pgOrderId },
      {
        status: OrderStatusType.PAYMENT_FAILED,
        paymentMethod: payload.payment.entity.method,
      },
    );

    const orderId = order.id;

    const orderHistory = new OrderHistory();

    // 4. create order history
    orderHistory.orderId = orderId;
    orderHistory.pgPaymentId = payload.payment.entity.id;
    orderHistory.status = OrderStatusType.PAYMENT_FAILED;
    orderHistory.createdById = order.bookings[0].userId;
    orderHistory.paymentAmount = payload.payment.entity.amount / 100;

    orderHistory.metaData = getPartialObject(payload.payment.entity, [
      'error_code',
      'error_description',
      'error_source',
      'error_step',
      'error_reason',
      'refund_status',
      'notes',
    ]);

    // 5. save order history and booking history
    const orderHistoryResult = await this.orderHistoryRepository.save(
      orderHistory,
    );

    return;
  }

  async createOrderAndBookingHistory(
    order: Order,
    bookingStatus: BookingStatusType,
    orderStatus: OrderStatusType,
    paymentAmount?: number,
    pgPaymentId?: string,
    metaData: any = {},
  ) {
    const orderHistory = new OrderHistory();

    // 1. create booking history
    orderHistory.bookingHistory = await this.createBookingHistory(
      order.bookings[0].userId,
      bookingStatus,
    );
    orderHistory.bookingHistory.bookingId = order.bookings[0].id;

    // 2. create order history
    orderHistory.orderId = order.id;
    orderHistory.pgPaymentId = pgPaymentId;
    orderHistory.status = orderStatus;
    orderHistory.createdById = order.bookings[0].userId;
    orderHistory.paymentAmount = paymentAmount;
    orderHistory.metaData = metaData;

    return orderHistory;
  }

  async updateOrderAndBookingStatus(
    order: Order,
    bookingStatus: BookingStatusType,
    orderStatus: OrderStatusType,
    paymentStatus?: PaymentStatusType,
  ) {
    // 1. update order status
    const updatedOrder = await this.orderRepository.update(
      { id: order.id },
      { status: orderStatus },
    );

    // 2. update booking status
    const updatedBooking = await this.bookingRepository.update(
      { orderId: order.id },
      { status: bookingStatus, paymentStatus: paymentStatus },
    );
  }

  async cancelAllPendingOrders(data: SecretAuthDto) {
    if (data.appSecret !== this.appConfigService.secret) {
      throw new UnauthorizedException('Invalid request');
    }
    const process = await this.schedulerService.create(
      new SchedularProcess(
        SchedularProcessType.EXPIRE_PENDING_ORDERS,
        'Expiring Pending Orders',
      ),
    );
    console.log('Expiring Pending Orders - Process No:', process.processNumber);
    // find all expired orders
    let expiredOrders = await this.orderRepository.findAll({
      where: {
        status: In([OrderStatusType.CREATED, OrderStatusType.PAYMENT_FAILED]),
        expireAt: LessThan(getNow()),
      },
      select: {
        id: true,
        pgOrderId: true,
        status: true,
        bookings: {
          id: true,
          bookingNumber: true,
          userId: true,
          assetType: true,
          assetId: true,
        },
      },
      relations: { bookings: true },
    });

    console.log('cancelAllPendingOrders: ', expiredOrders);
    let updatedOrder;
    let updatedBooking;
    let description = '';

    try {
      if (expiredOrders.length === 0) {
        description = 'No Pending Orders to Expire';
      } else {
        description = `Expiring ${expiredOrders.length} Pending Orders`;

        // Update all orders in Bulk
        const pgOrderIds = expiredOrders.map((order) => order.pgOrderId);
        const orderIds = expiredOrders.map((order) => order.id);

        // 1. update order status
        updatedOrder = await this.orderRepository.update(
          { pgOrderId: In(pgOrderIds) },
          { status: OrderStatusType.EXPIRED },
        );

        // 2. update booking status
        updatedBooking = await this.bookingRepository.update(
          { orderId: In(orderIds) },
          { status: BookingStatusType.FAILED },
        );

        // filter expired orders with bookings
        expiredOrders = expiredOrders.filter(
          (order) => order.bookings.length > 0,
        );

        // 3. Create Histories in bulk
        const orderHistories = expiredOrders.map(async (order) => {
          const orderHistory = await this.createOrderAndBookingHistory(
            order,
            BookingStatusType.FAILED,
            OrderStatusType.EXPIRED,
          );
          return orderHistory;
        });

        const awaitedOrderHistories = await Promise.all(orderHistories);
        // 5. save order history and booking history
        const orderHistoryResult = await this.orderHistoryRepository.repo.save(
          awaitedOrderHistories,
        );

        // 6. Revert booked quantity
        const bookings = expiredOrders.map((order) => order.bookings[0]);
        const reverted = await this.bookingService.revertBookedQuantity(
          bookings,
        );
      }

      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.COMPLETED,
        processDescription: description,
        processDetails: JSON.stringify({ updatedOrder, updatedBooking }),
      });
    } catch (e) {
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.FAILED,
        error: e.message,
        errorDetails: e.stack,
      });
    }

    return updatedOrder;
  }

  async cancelOrder(id: string, user: AuthPayload) {
    const order = await this.orderRepository.findOne({
      where: { id },
      select: {
        id: true,
        pgOrderId: true,
        status: true,
        bookings: {
          id: true,
          bookingNumber: true,
          userId: true,
          assetType: true,
          assetId: true,
          status: true,
        },
      },
      relations: { bookings: true },
    });

    if (!order) {
      return;
    }

    const bookings = await this.bookingRepository.findAll({
      where: { orderId: id },
      select: {
        id: true,
        status: true,
        bookingNumber: true,
        userId: true,
        assetType: true,
        assetId: true,
      },
      lock: { mode: 'pessimistic_write' },
    });

    order.bookings = bookings;

    if (
      !isBookingStatusAllowedForUpdate(
        order.bookings[0].status,
        BookingStatusType.FAILED,
      )
    ) {
      throw new BadRequestException('Order cannot be cancelled');
    }

    // 1. update order status
    // 2. update booking status
    await this.updateOrderAndBookingStatus(
      order,
      BookingStatusType.FAILED,
      OrderStatusType.FAILED,
      PaymentStatusType.FAILED,
    );

    // 3. create order history
    // 4. create booking history
    const orderHistory = await this.createOrderAndBookingHistory(
      order,
      BookingStatusType.FAILED,
      OrderStatusType.FAILED,
    );

    // 5. save order history and booking history
    const orderHistoryResult = await this.orderHistoryRepository.save(
      orderHistory,
    );

    // 6. Revert booked quantity
    await this.bookingService.revertBookedQuantity([order.bookings[0]]);
    return;
  }

  async createBookingPdf(bookingId: string, paymentMethod: string) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      select: {
        bookingTotal: {
          id: true,
          type: true,
          description: true,
          amount: true,
          rate: true,
        },
        user: { email: true },
      },
      relations: {
        bookingTotal: true,
        refundPolicies: true,
        user: true,
      },
    });

    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      booking.companyId,
    );

    let asset: Experience | Training;
    let bookingOptions: BookingOption[]; // Training or Experience Options

    switch (booking.assetType) {
      case AssetType.TRAINING:
        [booking.trainingSchedule, bookingOptions, asset] = await Promise.all([
          this.bookingTrainingScheduleRepository.findOne({
            where: { bookingId: booking.id },
          }),
          this.bookingTrainingOptionRepository.findAll({
            where: { bookingId: booking.id },
          }),
          this.trainingRepository.findOne({
            where: { id: booking.assetId },
            select: {
              id: true,
              name: true,
              description: true,
              bookingPrice: true,
              locationList: true,
              refundRemarks: true,
              status: true,
              isRefundable: true,
              isMultiday: true,
              duration: true,
              documents: { id: true, docTitle: true, publicUrl: true },
            },
            relations: {
              infoSections: true,
              primaryLocation: true,
              documents: true,
            },
            order: { infoSections: { order: 'ASC' } },
          }),
        ]);
        break;

      case AssetType.EXPERIENCE:
        [booking.experienceSchedule, bookingOptions, asset] = await Promise.all(
          [
            this.bookingExperienceScheduleRepository.findOne({
              where: { bookingId: booking.id },
            }),
            this.bookingExperienceOptionRepository.findAll({
              where: { bookingId: booking.id },
            }),
            this.experienceRepository.findOne({
              where: { id: booking.assetId },
              select: {
                id: true,
                name: true,
                description: true,
                bookingPrice: true,
                locationList: true,
                refundRemarks: true,
                status: true,
                isRefundable: true,
                isMultiday: true,
                duration: true,
                documents: { id: true, docTitle: true, publicUrl: true },
              },
              relations: {
                infoSections: true,
                primaryLocation: true,
                documents: true,
              },
              order: { infoSections: { order: 'ASC' } },
            }),
          ],
        );
        break;
    }

    // Convert startTime and endTime into 12hr format and add AM/PM
    // TODO: Refactor this and bring in above switch case as general booking schedule
    if (booking.trainingSchedule) {
      booking.trainingSchedule.startTime = get12HourFormat(
        booking.trainingSchedule?.startTime,
      );
      booking.trainingSchedule.endTime = get12HourFormat(
        booking.trainingSchedule?.endTime,
      );
    }
    if (booking.experienceSchedule) {
      booking.experienceSchedule.startTime = get12HourFormat(
        booking.experienceSchedule?.startTime,
      );
      booking.experienceSchedule.endTime = get12HourFormat(
        booking.experienceSchedule?.endTime,
      );
    }

    // Filter booking totals, remove commission, pg fee and their taxes
    // Then map rate to % wherever rate is not NaN
    booking.bookingTotal = booking.bookingTotal
      .filter(
        (total) =>
          total.type !== BookingTotalType.COMMISSION &&
          total.type !== BookingTotalType.COMMISSION_TAX &&
          total.type !== BookingTotalType.PG_FEE &&
          total.type !== BookingTotalType.PG_FEE_TAX &&
          total.type !== BookingTotalType.TCS,
      )
      .map((total) => {
        if (!isNaN(total.rate)) {
          total.rate = rateToPercentage(total.rate);
        }
        return total;
      });

    // Generate Booking HTML, PDF and Upload to S3 in Background
    try {
      const bookingPdf = this.generateBookingPdfAndUpload(
        asset,
        booking,
        bookingOptions,
        paymentMethod,
        vendorEmail,
      );
    } catch (error) {
      console.log('Error while uploading Booking pdf', error);
    }
  }

  async generateBookingPdfAndUpload(
    asset: Training | Experience,
    booking: Booking,
    bookingOptions: BookingOption[],
    paymentMethod: string,
    vendorEmail: string,
  ): Promise<any> {
    // Generate Booking HTML
    const bookingHtml = await HtmlHelper.getInstance().generateBookingHtml(
      asset,
      booking,
      bookingOptions,
      paymentMethod,
    );

    // Generate Booking PDF and Upload to S3
    const bookingPdf = await this.pdfService.generatePdfFromHtmlAndUpload(
      bookingHtml,
      booking.basePath + booking.fileName,
      {
        margin: {
          top: '40px',
          bottom: '40px',
        },
      },
      // `user/${booking.userId}/booking/${booking.bookingNumber}.pdf`,
    );

    // Send Email with Booking PDF To User
    await EmailHelper.getInstance().sendBookingConfirmationMail(
      bookingPdf,
      booking,
      [booking.email, booking.user.email],
      Role.CUSTOMER,
    );
    // Send Email with Booking PDF To Vendor
    await EmailHelper.getInstance().sendBookingConfirmationMail(
      bookingPdf,
      booking,
      [vendorEmail],
      Role.VENDOR,
    );

    return bookingPdf;
  }
}
