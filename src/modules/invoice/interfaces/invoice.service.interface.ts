import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Invoice } from '../entities/invoice.entity';
import { PayoutDto } from 'src/modules/payout/dtos/payout.dto';
import { BookingData } from '../dtos/booking-data.dto';
import { ReportFilterDto } from '../dtos/report-filter.dto';

export interface InvoiceServiceInterface {
  createBookingInvoices(data: BookingData): Promise<string[]>;

  createVendorInvoice(
    payout: PayoutDto,
    user: AuthPayload,
  ): Promise<{ invoice: Invoice; tdsAmount: number; netPayoutAmount: number }>;

  createMockBookingInvoicePdf(invoiceId: string, bookingNumber: string);

  getReports(filter: ReportFilterDto): Promise<string>;
}
