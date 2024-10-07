import { AutoMap } from '@automapper/classes';
import { BookingTotalDto } from 'src/modules/booking/dtos/booking-total.dto';
import { PayoutDto } from 'src/modules/payout/dtos/payout.dto';
import { InvoiceTotal } from '../entities/invoice-total.entity';
import { Company } from 'src/modules/entities';

export class VendorInvoiceBookingTotalsDto {
  @AutoMap()
  totals: BookingTotalDto[];

  @AutoMap()
  dueAmount: number;
}

export class InvoiceHtmlData {
  signaturePath: string;
  companyState: string;
  assetState: string;
  isVendorGstRegistered: boolean;
}

export class VendorInvoiceHtmlData {
  payout: PayoutDto;
  invoiceData: VendorInvoiceTotalsData;
  companyState: string;
  isVendorGstRegistered: boolean;
  maguchoCompany: Company;
}

export class VendorInvoiceTotalsData {
  invoiceTotals: InvoiceTotal[];
  totalBookingAmount: number;
  totalRefundAmount: number;
  deductionsBeforeTds: number;
  netInvoiceAmount: number;
  vendorDue: number;
  tdsAmount: number;
  netPayoutAmount: number;
}
