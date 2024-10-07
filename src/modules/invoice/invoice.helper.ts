import { MAGUCHO, RATES } from 'src/common/constants';
import { BookingTotalDto } from '../booking/dtos/booking-total.dto';
import {
  VendorInvoiceBookingTotalsDto,
  VendorInvoiceTotalsData,
} from './dtos/invoice-booking-total.dto';
import { Booking, BookingTotal, Refund } from '../entities';
import { BookingTotalType } from 'src/common/types/booking-total.type';
import { InvoiceTotal } from './entities/invoice-total.entity';
import { InvoiceTotalType } from 'src/common/types/invoice.type';
import { calculateTaxType } from 'src/common/types/tax-slab.type';

export function filterBookingTotalsForVendorInvoice(
  bookingTotals: BookingTotalDto[],
  companyId: string,
): VendorInvoiceBookingTotalsDto {
  const vendorBookingTotals = [
    ...bookingTotals.filter(
      (total) =>
        (total.billerId === companyId && companyId != MAGUCHO.COMPANY_ID) ||
        (companyId == MAGUCHO.COMPANY_ID &&
          [BookingTotalType.SUB_TOTAL, BookingTotalType.TAX].includes(
            total.type,
          )),
    ),
    ...bookingTotals
      .filter(
        (total) =>
          (total.billerId === MAGUCHO.COMPANY_ID &&
            total.type !== BookingTotalType.TAX &&
            companyId != MAGUCHO.COMPANY_ID) ||
          (companyId == MAGUCHO.COMPANY_ID &&
            [
              BookingTotalType.COMMISSION,
              BookingTotalType.COMMISSION_TAX,
              BookingTotalType.PG_FEE,
              BookingTotalType.TCS,
            ].includes(total.type)),
      )
      .map((total) => {
        return {
          ...total,
          amount: -total.amount,
        };
      }),
  ];

  const vendorDueAmount = vendorBookingTotals.reduce(
    (acc, total) => acc + total.amount,
    0,
  );

  return { totals: vendorBookingTotals, dueAmount: vendorDueAmount };
}

export function filterBookingTotalsForCustomerInvoice(
  bookingTotals: BookingTotal[],
  companyId: string,
): BookingTotal[] {
  return bookingTotals.filter(
    (total) =>
      total.billerId === companyId || total.type === BookingTotalType.TAX,
  );
}

export function filterBookingTotalsForPlatformDue(
  bookingTotals: BookingTotalDto[],
  companyId: string,
): BookingTotalDto[] {
  return [
    ...bookingTotals.filter(
      (total) =>
        (total.billerId === MAGUCHO.COMPANY_ID &&
          total.type !== BookingTotalType.PG_FEE &&
          companyId !== MAGUCHO.COMPANY_ID) ||
        (companyId == MAGUCHO.COMPANY_ID &&
          [
            BookingTotalType.TCS,
            BookingTotalType.COMMISSION,
            BookingTotalType.COMMISSION_TAX,
          ].includes(total.type)),
    ),
    ...bookingTotals
      .filter((total) => total.type === BookingTotalType.PG_FEE_TAX)
      .map((total) => {
        return {
          ...total,
          amount: -total.amount,
        };
      }),
  ];
}

// Calculate Invoice Totals from all bookings (booking totals)
export function calculateInvoiceTotalsFromBookings(
  bookings: Booking[],
  refunds: Refund[],
  companyId: string,
  companyState: string,
): VendorInvoiceTotalsData {
  const invoiceTotalData = {
    totalBookingAmount: 0,
    totalRefundAmount: 0,
    subTotal: 0,
    tax: 0, //where biller is vendor(companyId)
    commission: 0,
    commissionTax: 0,
    pgFee: 0,
    tcs: 0,
  };

  // Get Data from Booking Totals
  for (const booking of bookings) {
    for (const bookingTotal of booking.bookingTotal) {
      switch (bookingTotal.type) {
        case BookingTotalType.SUB_TOTAL:
          invoiceTotalData.totalBookingAmount += bookingTotal.amount;
          invoiceTotalData.subTotal += bookingTotal.amount;
          break;
        case BookingTotalType.TAX:
          if (bookingTotal.billerId === companyId) {
            invoiceTotalData.totalBookingAmount += bookingTotal.amount;
            invoiceTotalData.tax += bookingTotal.amount;
          }
          break;
        case BookingTotalType.COMMISSION:
          invoiceTotalData.commission += bookingTotal.amount;
          break;
        case BookingTotalType.COMMISSION_TAX:
          invoiceTotalData.commissionTax += bookingTotal.amount;
          break;
        case BookingTotalType.PG_FEE:
          invoiceTotalData.pgFee += bookingTotal.amount;
          break;
        case BookingTotalType.TCS:
          invoiceTotalData.tcs += bookingTotal.amount;
          break;
      }
    }
  }

  // Get Data from Refunds
  for (const refund of refunds) {
    for (const refundTotal of refund.refundTotals) {
      switch (refundTotal.type) {
        case BookingTotalType.SUB_TOTAL:
          invoiceTotalData.totalRefundAmount += refundTotal.amount;
          invoiceTotalData.subTotal += refundTotal.amount;
          break;
        case BookingTotalType.TAX:
          if (refundTotal.billerId === companyId) {
            invoiceTotalData.totalRefundAmount += refundTotal.amount;
            invoiceTotalData.tax += refundTotal.amount;
          }
          break;
        case BookingTotalType.COMMISSION:
          invoiceTotalData.commission += refundTotal.amount;
          break;
        case BookingTotalType.COMMISSION_TAX:
          invoiceTotalData.commissionTax += refundTotal.amount;
          break;
        case BookingTotalType.TCS:
          invoiceTotalData.tcs += refundTotal.amount;
          break;
      }
    }
  }

  // Create InvoiceTotals
  const invoiceTotals: InvoiceTotal[] = [
    {
      type: InvoiceTotalType.COMMISSION,
      description: 'Platform Commission',
      order: 3,
      amount: invoiceTotalData.commission,
    } as InvoiceTotal,
    {
      type: InvoiceTotalType.PG_FEE,
      description: 'Payment Gateway Fee',
      order: 2,
      amount: invoiceTotalData.pgFee,
    } as InvoiceTotal,
    {
      type: InvoiceTotalType.TCS,
      description: 'TCS',
      order: 1,
      amount: invoiceTotalData.tcs,
    } as InvoiceTotal,
  ];

  // calculate tax type
  const taxes = calculateTaxType(MAGUCHO.STATE, companyState);

  taxes.forEach((tax) => {
    invoiceTotals.push({
      type: InvoiceTotalType.TAX,
      description: 'Platform Commission Tax - ' + tax,
      order: 4,
      rate: RATES.COMMISSION_TAX_RATE / taxes.length,
      amount: invoiceTotalData.commissionTax / taxes.length,
    } as InvoiceTotal);
  });

  // deductions before tds
  const deductionsBeforeTds =
    invoiceTotalData.commission +
    invoiceTotalData.commissionTax +
    invoiceTotalData.pgFee +
    invoiceTotalData.tcs;

  // calculate tds
  const vendorDue =
    invoiceTotalData.subTotal + invoiceTotalData.tax - deductionsBeforeTds;

  const calculatedTds = vendorDue * RATES.TDS_RATE;
  const tdsAmount = calculatedTds < 0 ? 0 : calculatedTds;

  invoiceTotals.push({
    type: InvoiceTotalType.TDS,
    description: 'TDS',
    order: 5,
    rate: RATES.TDS_RATE,
    amount: tdsAmount,
  } as InvoiceTotal);

  return {
    invoiceTotals,
    totalBookingAmount: invoiceTotalData.totalBookingAmount,
    totalRefundAmount: invoiceTotalData.totalRefundAmount,
    deductionsBeforeTds,
    netInvoiceAmount: deductionsBeforeTds + tdsAmount,
    vendorDue,
    tdsAmount,
    netPayoutAmount: vendorDue - tdsAmount,
  };
}
