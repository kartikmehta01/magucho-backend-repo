import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Between, Brackets, In, Not, SelectQueryBuilder } from 'typeorm';
import { ChekoutServiceInterface } from './interfaces/checkout.service.interface';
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
import { BookingTotalDto } from './dtos/bookingTotal.dto';
import {
  CompanyRepository,
  ExperienceImagesRepository,
  TrainingImagesRepository,
} from 'src/repositories';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { ExperienceCustomSlotRepository } from 'src/repositories/experience-custom-slot.repository';
import { TrainingPriceOptionRepository } from 'src/repositories/training-price-options.repository';
import { TrainingCustomSlotRepository } from 'src/repositories/training-custom-slot.repository';
import { TrainingScheduleRepository } from 'src/repositories/training-schedule.repository';
import { BookingStatusRepository } from 'src/repositories/booking-status.repository';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { BookingTotalType } from 'src/common/types/booking-total.type';
import { TaxType } from 'src/common/types/tax-slab.type';
import { TaxSlabRepository } from 'src/repositories/tax-slab.repository';
import { RazorpayService } from '../razorpay/razorpay.service';
import { json } from 'stream/consumers';

@Injectable()
export class CheckoutService implements ChekoutServiceInterface {
  constructor(
    @Inject('BookingServiceInterface')
    private readonly bookingservice: BookingService,
    private readonly productRepository: ProductRepository,
    private readonly productScheduleRepository: ProductScheduleRepository,
    private readonly experienceScheduleRepository: ExperienceScheduleRepository,
    private readonly experiencePriceOptionRepository: ExperiencePriceOptionRepository,
    private readonly experienceImagesRepository: ExperienceImagesRepository,
    private readonly experienceCustomSlotRepository: ExperienceCustomSlotRepository,
    private readonly trainingPriceOptionRepository: TrainingPriceOptionRepository,
    private readonly trainingScheduleRepository: TrainingScheduleRepository,
    private readonly trainingCustomSlotRepository: TrainingCustomSlotRepository,
    private readonly trainingImagesRepository: TrainingImagesRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly bookingStatusRepository: BookingStatusRepository,
    private readonly companyRepository: CompanyRepository,
    private readonly taxSlabRepository: TaxSlabRepository,
    private readonly razorpayService: RazorpayService,
    @InjectMapper() private readonly checkoutMapper: Mapper,
  ) { }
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
    let result;
    switch (data.assetType) {
      case AssetType.EXPERIENCE:
        result = this.checkExperienceAvailabilty(data);
        break;
      case AssetType.TRAINING:
        result = this.checkTrainingAvailabilty(data);
        break;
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
  ): Promise<BookingTotalDto> {
    if (!schedule) {
      schedule = await this.experienceScheduleRepository.findOne({
        where: {
          id: data.scheduleId,
          experienceId: data.assetId,
          slotOptions: { id: data.slotId },
        },
        relations: { slotOptions: true },
        select: {
          id: true,
          experienceId: true,
          startDate: true,
          endDate: true,
          slotOptions: {
            id: true,
            quantity: true,
            bookedQuantity: true,
            startTime: true,
            endTime: true,
            scheduleId: true,
          },
        },
      });
    }
    const requiredQuantity = data.options.reduce(
      (total, option) => total + option.quantity,
      0,
    );
    if (
      !schedule ||
      schedule.slotOptions?.length === 0 ||
      schedule.slotOptions[0].quantity -
      schedule.slotOptions[0].bookedQuantity <
      requiredQuantity
    ) {
      return null;
    }
    const customPriceIds = data.options.map((option) => option.customPriceId);
    const priceOptionIds = data.options.map((option) => option.priceOptionId);

    const [options, image] = await Promise.all([
      this.experiencePriceOptionRepository
        .getRepository()
        .createQueryBuilder('pr')
        .leftJoinAndSelect(
          ExperienceCustomPrice,
          'cp',
          'cp.price_option_id = pr.id AND cp.id IN (:...customPriceIds)',
          {
            customPriceIds,
          },
        )
        .where('pr.id IN (:...priceOptionIds)', { priceOptionIds })
        .select([
          'pr.id as priceOptionId',
          'pr.price as price',
          'pr.name as name',
          'cp.id as customPriceId',
          'cp.price as customPrice',
        ])
        .getRawMany<PriceOptionRaw>(),
      this.experienceImagesRepository.findOne({
        where: { experienceId: schedule.experienceId, isPrimary: true },
        relations: { experience: true },
        select: {
          id: true,
          publicUrl: true,
          experience: {
            name: true,
            shortDescription: true,
            companyId: true,
            locationList: true,
            taxSlabId: true,
          },
        },
      }),
    ]);
    data.options.forEach((opt) => {
      const match = options.find(
        (item) => item.priceoptionid === opt.priceOptionId,
      );
      opt.customPrice = match.customprice
        ? Number(match.customprice)
        : match.customprice;
      opt.price = Number(match.price);
      opt.name = match.name;
    });

    const total: BookingTotalDto = {
      name: image?.experience.name,
      companyId: image.experience.companyId,
      locationState: image.experience.locationList[0]?.state,
      taxSlabId: image.experience.taxSlabId,
      primaryImageUrl: image.publicUrl,
      shortDescription: image.experience.shortDescription,
      bookingAmount: data.options.reduce(
        (total, option) =>
          total + option.quantity * Number(option.customPrice ?? option.price),
        0,
      ),
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      startTime: schedule.slotOptions[0].startTime,
      endTime: schedule.slotOptions[0].endTime,
      options: data.options,
      totalQuantity: requiredQuantity,
    };

    return total;
  }

  async createExperienceBooking(userId: string, data: CheckoutDto) {
    const schedule = await this.experienceScheduleRepository.findOne({
      where: {
        id: data.scheduleId,
        experienceId: data.assetId,
        slotOptions: { id: data.slotId },
      },
      relations: { slotOptions: true },
      select: {
        id: true,
        experienceId: true,
        startDate: true,
        endDate: true,
        slotOptions: {
          id: true,
          quantity: true,
          bookedQuantity: true,
          startTime: true,
          endTime: true,
        },
      },
    });
    const total = await this.checkExperienceAvailabilty(data, schedule);
    if (!total) {
      throw new BadRequestException('Experience not available');
    }
    const booking = {
      ...(await this.checkoutMapper.mapAsync(data, CheckoutDto, Booking)),
      userId,
      assetType: AssetType.EXPERIENCE,
      assetName: total.name,
      total: total.bookingAmount,
    } as Booking;

    // create experience schedule and options
    [booking.experienceSchedule, booking.experienceOptions] = await Promise.all(
      [
        this.checkoutMapper.mapAsync(
          schedule,
          ExperienceSchedule,
          BookingExperienceSchedule,
        ),
        this.checkoutMapper.mapArrayAsync(
          data.options,
          PriceOption,
          BookingExperienceOption,
        ),
      ],
    );
    booking.experienceSchedule.quantity = total.totalQuantity;

    // create booking history
    booking.history = await this.createBookingHistory(
      'insert-later-123456789',
      userId,
    );

    // create razorpay order

    //----create RP order and save its order id to order.pgOrderId - start-------
    const paymentOrder = await this.razorpayService.createOrder(
      booking.total,
      booking.bookingNumber,
    );
    // booking.transactionId = paymentOrder.id;
    //----create RP order and save its order id to order.pgOrderId - end -------

    // create booking total --> order total
    // booking.bookingTotal = await this.createOrderTotal(total);

    // create order

    const result = await this.bookingRepository.saveWithAudit(booking, userId);
    if (result?.bookingNumber) {
      const slotToUpdate = schedule.slotOptions[0];
      slotToUpdate.bookedQuantity += total.totalQuantity;
      await this.experienceCustomSlotRepository.save(slotToUpdate);
    }
    return {
      bookingNumber: result.bookingNumber,
      orderId: paymentOrder.id,
      amount: paymentOrder.amount_due,
    };
  }

  async checkTrainingAvailabilty(
    data: CheckAvailabilityDto,
    schedule: TrainingSchedule = null,
  ): Promise<BookingTotalDto> {
    if (!schedule) {
      schedule = await this.trainingScheduleRepository.findOne({
        where: {
          id: data.scheduleId,
          trainingId: data.assetId,
          slotOptions: { id: data.slotId },
        },
        relations: { slotOptions: true },
        select: {
          id: true,
          trainingId: true,
          startDate: true,
          endDate: true,
          slotOptions: {
            id: true,
            quantity: true,
            bookedQuantity: true,
            startTime: true,
            endTime: true,
            scheduleId: true,
          },
        },
      });
    }
    const requiredQuantity = data.options.reduce(
      (total, option) => total + option.quantity,
      0,
    );
    if (
      !schedule ||
      schedule.slotOptions?.length === 0 ||
      schedule.slotOptions[0].quantity -
      schedule.slotOptions[0].bookedQuantity <
      requiredQuantity
    ) {
      return null;
    }
    const customPriceIds = data.options.map((option) => option.customPriceId);
    const priceOptionIds = data.options.map((option) => option.priceOptionId);

    const [options, image] = await Promise.all([
      this.trainingPriceOptionRepository
        .getRepository()
        .createQueryBuilder('pr')
        .leftJoinAndSelect(
          TrainingCustomPrice,
          'cp',
          'cp.price_option_id = pr.id AND cp.id IN (:...customPriceIds)',
          {
            customPriceIds,
          },
        )
        .where('pr.id IN (:...priceOptionIds)', { priceOptionIds })
        .select([
          'pr.id as priceOptionId',
          'pr.price as price',
          'pr.name as name',
          'cp.id as customPriceId',
          'cp.price as customPrice',
        ])
        .getRawMany<PriceOptionRaw>(),
      this.trainingImagesRepository.findOne({
        where: { trainingId: schedule.trainingId, isPrimary: true },
        relations: { training: true },
        select: {
          id: true,
          publicUrl: true,
          training: {
            name: true,
            shortDescription: true,
            companyId: true,
            locationList: true,
            taxSlabId: true,
          },
        },
      }),
    ]);
    data.options.forEach((opt) => {
      const match = options.find(
        (item) => item.priceoptionid === opt.priceOptionId,
      );
      opt.customPrice = match.customprice
        ? Number(match.customprice)
        : match.customprice;
      opt.price = Number(match.price);
      opt.name = match.name;
    });

    const total: BookingTotalDto = {
      name: image?.training.name,
      companyId: image.training.companyId,
      locationState: image.training.locationList[0]?.state,
      taxSlabId: image.training.taxSlabId,
      primaryImageUrl: image.publicUrl,
      shortDescription: image.training.shortDescription,
      bookingAmount: data.options.reduce(
        (total, option) =>
          total + option.quantity * Number(option.customPrice ?? option.price),
        0,
      ),
      startDate: schedule.startDate,
      endDate: schedule.endDate,
      startTime: schedule.slotOptions[0].startTime,
      endTime: schedule.slotOptions[0].endTime,
      options: data.options,
      totalQuantity: requiredQuantity,
    };

    return total;
  }

  async createTrainingBooking(userId: string, data: CheckoutDto) {
    const schedule = await this.trainingScheduleRepository.findOne({
      where: {
        id: data.scheduleId,
        trainingId: data.assetId,
        slotOptions: { id: data.slotId },
      },
      relationLoadStrategy: 'query',
      relations: { slotOptions: true },
      select: {
        id: true,
        trainingId: true,
        startDate: true,
        endDate: true,
        slotOptions: {
          id: true,
          quantity: true,
          bookedQuantity: true,
          startTime: true,
          endTime: true,
        },
      },
    });
    const total = await this.checkTrainingAvailabilty(data, schedule);
    if (!total) {
      throw new BadRequestException('Training not available');
    }
    const booking = {
      ...(await this.checkoutMapper.mapAsync(data, CheckoutDto, Booking)),
      userId,
      assetType: AssetType.TRAINING,
      assetName: total.name,
      total: total.bookingAmount,
    } as Booking;

    // create training schedule and options
    [booking.trainingSchedule, booking.trainingOptions] = await Promise.all([
      this.checkoutMapper.mapAsync(
        schedule,
        TrainingSchedule,
        BookingTrainingSchedule,
      ),
      this.checkoutMapper.mapArrayAsync(
        data.options,
        PriceOption,
        BookingTrainingOption,
      ),
    ]);
    booking.trainingSchedule.quantity = total.totalQuantity;

    // create booking history
    booking.history = await this.createBookingHistory(
      'insert-later-123456789',
      userId,
    );

    // create razorpay order

    //----create RP order and save its order id to order.pgOrderId - start-------
    const paymentOrder = await this.razorpayService.createOrder(
      booking.total,
      booking.bookingNumber,
    );
    // booking.transactionId = paymentOrder.id;
    //----create RP order and save its order id to order.pgOrderId - end -------

    // create booking total --> order total
    // booking.bookingTotal = await this.createOrderTotal(total);

    // create order

    const result = await this.bookingRepository.saveWithAudit(booking, userId);
    if (result?.bookingNumber) {
      const slotToUpdate = schedule.slotOptions[0];
      slotToUpdate.bookedQuantity += total.totalQuantity;
      await this.trainingCustomSlotRepository.save(slotToUpdate);
    }
    return {
      bookingNumber: result.bookingNumber,
      orderId: paymentOrder.id,
      amount: paymentOrder.amount_due,
    };
  }

  //Validate and update order/booking from webhook
  async validateAndUpdateOrder(data: any, signature: string) {
    const isValid = this.razorpayService.validateWebhook(data, signature);
    //if isValid is true update order and booking details
    console.log(
      `webhook request -> isValid: ${isValid} \n data: ${JSON.stringify(data)}`,
    );
  }

  async createBookingHistory(transactionId: string, userId: string) {
    const status = await this.bookingStatusRepository.findOne({
      where: { name: BookingStatusType.PENDING },
    });
    return [
      {
        statusId: status.id,
        // pgPaymentId: transactionId,
        createdById: userId,
      } as BookingHistory,
    ];
  }
}
