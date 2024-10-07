/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  afterMap,
  createMap,
  forMember,
  fromValue,
  ignore,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { Payout } from '../entities';
import { TransactionView } from './entities/transaction-view.entity';
import { TransactionDto } from './dtos/transaction.dto';
import { PayoutDto } from './dtos/payout.dto';
import { RATES } from 'src/common/constants';
import {
  filterBookingTotalsForPlatformDue,
  filterBookingTotalsForVendorInvoice,
} from '../invoice/invoice.helper';

@Injectable()
export class PayoutMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        TransactionView,
        TransactionDto,
        forMember(
          (dest) => dest.netCommission,
          mapFrom((src) => -src.netCommission),
        ),
        forMember(
          (dest) => dest.netPgFee,
          mapFrom((src) => -src.netPgFee),
        ),
        forMember(
          (dest) => dest.total,
          mapFrom((src) =>
            src.transactionType === 'Refund' ? -src.total : src.total,
          ),
        ),
        forMember(
          (dest) => dest.grossTotal,
          mapFrom((src) => {
            if (src.transactionType === 'Refund') {
              return -src.total - src.netTaxes;
            }
            return src.total - src.netTaxes - src.netPgFee;
          }),
        ),
        forMember(
          (dest) => dest.subTotal,
          mapFrom((src) => {
            if (src.transactionType === 'Refund') {
              return -src.total - src.netTaxes;
            }
            return src.total - src.netTaxes;
          }),
        ),
        forMember(
          (dest) => dest.deductionsBeforeTds,
          mapFrom((src) => {
            return src.commission + src.commissionTax + src.pgFee + src.tcs;
          }),
        ),
        forMember(
          (dest) => dest.dueAmount,
          mapFrom((src) => {
            return filterBookingTotalsForVendorInvoice(
              src.bookingTotals,
              src.companyId,
            ).dueAmount;
          }),
        ),
        forMember(
          (dest) => dest.vendorDue,
          mapFrom((src) => {
            return filterBookingTotalsForVendorInvoice(
              src.bookingTotals,
              src.companyId,
            ).totals;
          }),
        ),
        forMember(
          (dest) => dest.platformDue,
          mapFrom((src) => {
            return filterBookingTotalsForPlatformDue(
              src.bookingTotals,
              src.companyId,
            );
          }),
        ),
        forMember(
          (dest) => dest.vendorTaxCollection,
          mapFrom((src) => {
            return src.tcs !== null && src.tcs !== undefined && src.tcs !== 0
              ? src.netTaxes
              : 0;
          }),
        ),
        // afterMap((src, dest) => {
        //   const {totals, dueAmount} = filterBookingTotalsForVendorInvoice(
        //     src.bookingTotals,
        //     src.companyId,
        //   );
        //   dest.vendorDue = totals;
        //   dest.dueAmount = dueAmount;
        // }),
      );

      createMap(mapper, PayoutDto, Payout);
      createMap(
        mapper,
        Payout,
        PayoutDto,
        forMember(
          (dest) => dest.companyName,
          mapFrom((src) => src.company?.name),
        ),
        forMember(
          (dest) => dest.bankName,
          mapFrom((src) => src.companyBankAccount?.bankName),
        ),
        forMember(
          (dest) => dest.accountHolder,
          mapFrom((src) => src.companyBankAccount?.accountHolder),
        ),
        forMember(
          (dest) => dest.accountType,
          mapFrom((src) => src.companyBankAccount?.accountType),
        ),
        forMember(
          (dest) => dest.isPrimary,
          mapFrom((src) => src.companyBankAccount?.isPrimary),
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
      );
    };
  }
}
