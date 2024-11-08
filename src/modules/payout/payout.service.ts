import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { PayoutServiceInterface } from './interfaces/payout.service.interface';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Company, Payout } from '../entities';
import { BookingRepository } from 'src/repositories/booking.repository';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { RefundRepository } from 'src/repositories/refund.repository';
import { ALIAS_KEY } from 'src/common/constants';
import { TransactionBaseFilterDto } from 'src/common/dtos/transaction-base-filter.dto';
import { TransactionView } from './entities/transaction-view.entity';
import { TransactionViewRepository } from 'src/repositories/transaction-view.repository';
import { TransactionDto } from './dtos/transaction.dto';
import { PayoutDto } from './dtos/payout.dto';
import { DeepPartial, In } from 'typeorm';
import { PayoutRepository } from 'src/repositories/payout.repository';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { ClassProperty } from 'src/common/types/common.type';
import { TransactionType } from 'src/common/types/transaction.type';
import { InvoiceServiceInterface } from '../invoice/interfaces/invoice.service.interface';
import { getNow } from 'src/common/helpers/date-time.helper';
import { BookingTotalType } from 'src/common/types/booking-total.type';
import * as moment from 'moment-timezone';

@Injectable()
export class PayoutService implements PayoutServiceInterface {
  constructor(
    @Inject('InvoiceServiceInterface')
    private readonly invoiceService: InvoiceServiceInterface,
    private readonly payoutRepository: PayoutRepository,
    private readonly refundRepository: RefundRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly transactionViewRepository: TransactionViewRepository,
    @InjectMapper() private readonly payoutMapper: Mapper,
  ) {}

  async getTransactionsReadyForSettlement(
    filter: TransactionBaseFilterDto,
  ): Promise<TransactionDto[]> {
    filter.searchColumns = ['description'];
    filter.page = null;
    filter.limit = null;

    if (filter.startDate) {
      filter.where['availableOn$gte'] = moment(filter.startDate)
        .set('hour', 0)
        .set('minute', 0)
        .set('second', 0)
        .format('YYYY-MM-DD HH:mm:ssZ');
    }
    if (filter.endDate) {
      filter.where['availableOn$lte'] = moment(filter.endDate)
        .set('hour', 23)
        .set('minute', 59)
        .set('second', 59)
        .format('YYYY-MM-DD HH:mm:ssZ');
    }
    if (filter.companyId) {
      filter.where.companyId = filter.companyId;
    }
    filter.where.payoutId = null;

    const builder = this.transactionViewRepository.advanceFilterBuilder(filter);

    builder
      .andWhere('booking.invoiceId IS NOT NULL')
      .leftJoin(
        'bookings',
        'booking',
        'booking.bookingNumber = al.bookingNumber',
      );

    const results = await builder.getMany();

    const mappedResults = await this.payoutMapper.mapArrayAsync(
      results,
      TransactionView,
      TransactionDto,
    );

    return mappedResults;
  }

  async getSales(
    filter: TransactionBaseFilterDto,
  ): Promise<PaginatedResponse<TransactionDto>> {
    filter.searchColumns = ['description'];

    const page = filter.page;
    const limit = filter.limit;

    const sort = filter.sort;
    filter.sort = null;

    if (filter.startDate) {
      filter.where['createdAt$gte'] = moment(filter.startDate)
        .set('hour', 0)
        .set('minute', 0)
        .set('second', 0)
        .format('YYYY-MM-DD HH:mm:ssZ');
    }
    if (filter.endDate) {
      filter.where['createdAt$lte'] = moment(filter.endDate)
        .set('hour', 23)
        .set('minute', 59)
        .set('second', 59)
        .format('YYYY-MM-DD HH:mm:ssZ');
    }

    if (filter.companyId) {
      filter.where.companyId = filter.companyId;
    }

    const builder = this.transactionViewRepository.advanceFilterBuilder(filter);

    delete filter.page;
    delete filter.limit;

    const summaryBuilder =
      this.transactionViewRepository.advanceFilterBuilder(filter);

    // sort builder
    const alias = ALIAS_KEY();
    filter.sort = sort ?? [{ createdAt: 'DESC' }];
    filter.sort?.forEach((sort) => {
      Object.keys(sort).forEach((key) => {
        if (key.includes('.')) {
          builder.addOrderBy(key, sort[key]);
        } else {
          builder.addOrderBy(`${alias}.${key}`, sort[key]);
        }
      });
    });

    const totalCount = await builder.getCount();
    const results = await builder.getMany();

    // get summary of transactions
    const summary = await summaryBuilder
      .select('COUNT(al.transactionType)', 'totalCount')
      .addSelect('al.transactionType', 'transactionType')
      .addSelect('SUM(al.total)', 'totalAmount')
      .addSelect('SUM(al.netCommission)', 'totalNetCommission')
      .addSelect('SUM(al.netPgFee)', 'totalNetPgFee')
      .addSelect('SUM(al.netTaxes)', 'totalTaxAmount')
      // .addSelect(
      //   `SUM(
      //     COALESCE(
      //       (SELECT SUM((item->>'amount')::numeric)
      //       FROM jsonb_array_elements(al.bookingTotals) item
      //       WHERE item->>'type' = '${BookingTotalType.TAX}'
      //       ), 0
      //     )
      //   )`,
      //   'totalTaxAmount',
      // )
      .groupBy('al.transactionType')
      .getRawMany();

    const mappedResults = await this.payoutMapper.mapArrayAsync(
      results,
      TransactionView,
      TransactionDto,
    );

    const mappedSummary = summary.map((item) => {
      if (item.transactionType === TransactionType.REFUND) {
        item.totalAmount = -item.totalAmount;
        item.grossTotal = item.totalAmount - item.totalTaxAmount;
      } else {
        item.totalAmount = +item.totalAmount;
        item.totalNetCommission = +item.totalNetCommission;
        item.totalNetPgFee = +item.totalNetPgFee;
        item.grossTotal =
          item.totalAmount - item.totalTaxAmount - item.totalNetPgFee;
      }
      item.totalTaxAmount = +item.totalTaxAmount;
      item.totalCount = +item.totalCount;
      return item;
    });

    return {
      totalCount,
      addittionalData: mappedSummary,
      page: page,
      limit: limit,
      rows: mappedResults,
    };
  }

  async findAllPayouts(
    filter: BaseFilterDto<Payout>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<PayoutDto>> {
    filter.searchColumns = ['accountNumber'];
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];
    filter.relations = {
      company: ['name', 'displayName'] as ClassProperty<Company>,
    };

    const builder = this.payoutRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const results = await builder.getMany();

    const mappedResults = await this.payoutMapper.mapArrayAsync(
      results,
      Payout,
      PayoutDto,
    );

    return {
      totalCount,
      page: filter.page,
      limit: filter.limit,
      rows: mappedResults,
    };
  }

  async getPayoutDetails(id: string, user: AuthPayload): Promise<any> {
    const payoutTransaction = await this.transactionViewRepository.findAll({
      where: { payoutId: id },
    });

    const payout = await this.payoutRepository.findOneOrThrowError({
      where: { id },
      select: {
        company: { name: true, gstNumber: true },
        invoice: { fileName: true, basePath: true, invoiceNumber: true },
      },
      relations: { company: true, companyBankAccount: true, invoice: true },
    });

    const mappedPayout = await this.payoutMapper.mapAsync(
      payout,
      Payout,
      PayoutDto,
    );

    mappedPayout.transactions = await this.payoutMapper.mapArrayAsync(
      payoutTransaction,
      TransactionView,
      TransactionDto,
    );

    // get summary of transactions
    const summary = await this.transactionViewRepository.repo
      .createQueryBuilder('al')
      .select('COUNT(al.transactionType)', 'totalCount')
      .addSelect('al.transactionType', 'transactionType')
      .addSelect('SUM(al.total)', 'totalAmount')
      .addSelect('SUM(al.netCommission)', 'totalNetCommission')
      .addSelect('SUM(al.netTaxes)', 'totalTaxAmount')
      .addSelect(
        `SUM(
          COALESCE(
            (SELECT SUM((item->>'amount')::numeric)
            FROM jsonb_array_elements(al.bookingTotals) item
            WHERE item->>'type' IN ('${BookingTotalType.COMMISSION}', '${BookingTotalType.COMMISSION_TAX}', '${BookingTotalType.PG_FEE}', '${BookingTotalType.TCS}')
            ), 0
          )
        )`,
        'deductionsBeforeTds', // commission + commission tax + pgfee + tcs
      )
      .where('al.payoutId = :id', { id })
      .groupBy('al.transactionType')
      .getRawMany();

    const mappedSummary = summary.map((item) => {
      if (item.transactionType === TransactionType.REFUND) {
        item.totalAmount = -item.totalAmount;
        item.dueAmount =
          item.totalAmount -
          item.deductionsBeforeTds -
          (payout.company.gstNumber ? 0 : item.totalTaxAmount);
      } else {
        item.totalAmount = +item.totalAmount;
        item.totalNetCommission = +item.totalNetCommission;
        item.dueAmount =
          item.totalAmount -
          item.deductionsBeforeTds -
          (payout.company.gstNumber ? 0 : item.totalTaxAmount);
      }
      item.subTotal = item.totalAmount - item.totalTaxAmount;
      item.totalTaxAmount = payout.company.gstNumber ? +item.totalTaxAmount : 0;
      item.deductionsBeforeTds = +item.deductionsBeforeTds;
      item.totalCount = +item.totalCount;
      return item;
    });

    return { additionalData: mappedSummary, payout: mappedPayout };
  }

  async addPayout(payoutDto: PayoutDto, user: AuthPayload): Promise<any> {
    // check validations
    if (
      (!payoutDto.bookingIds || payoutDto.bookingIds.length === 0) &&
      (!payoutDto.refundIds || payoutDto.refundIds.length === 0)
    ) {
      throw new BadRequestException(
        'Atleast One BookingId or RefundId is required',
      );
    }

    // TODO: Check if all bookings and refunds are from same company

    // 1. get all bookings from bookingIds
    const bookings = await this.bookingRepository.findAll({
      where: { id: In(payoutDto.bookingIds) },
    });

    // 2. get all refunds from refundIds
    const refunds = await this.refundRepository.findAll({
      where: { id: In(payoutDto.refundIds) },
    });

    console.log('bookings', bookings);
    console.log('refunds', refunds);

    // 3. create payout
    const mappedPayout = this.payoutMapper.map(payoutDto, PayoutDto, Payout);
    mappedPayout.createdById = user.id;
    mappedPayout.bookings = bookings;
    mappedPayout.refunds = refunds;
    mappedPayout.payoutNumber = `PAY-${getNow().valueOf()}`;

    // 4. create invoice
    const { invoice, tdsAmount, netPayoutAmount } =
      await this.invoiceService.createVendorInvoice(payoutDto, user);
    mappedPayout.invoice = invoice;
    mappedPayout.tds = tdsAmount;
    mappedPayout.totalAmount = netPayoutAmount;

    // 5. save payout along with bookings, refunds and invoice
    await this.payoutRepository.save(mappedPayout);

    return mappedPayout;
  }

  async updatePayout(
    id: string,
    updatePayoutDto: PayoutDto,
    user: AuthPayload,
  ): Promise<PayoutDto> {
    // check validations
    const updates: DeepPartial<Payout> = {
      ...updatePayoutDto,
      updatedById: user.id,
    };

    // 1. update payout
    const payout = await this.payoutRepository.update(id, updates);

    return updatePayoutDto;
  }
}
