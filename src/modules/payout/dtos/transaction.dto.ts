import { AutoMap } from '@automapper/classes';
import { BookingTotalDto } from 'src/modules/booking/dtos/booking-total.dto';

export class TransactionDto {
  @AutoMap()
  id: string;

  @AutoMap()
  transactionType: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  availableOn: Date;

  @AutoMap()
  total: number; // booking amount + tax amount

  @AutoMap()
  netPgFee: number; // net pgfee --> -ve

  @AutoMap()
  netCommission: number; // net commission --> -ve

  @AutoMap()
  netTaxes: number; // total tax amount

  @AutoMap()
  grossTotal: number; // total - net taxes - net pgfee

  @AutoMap()
  subTotal: number; // total - tax amount

  @AutoMap()
  dueAmount: number; // final total to be paid out

  @AutoMap()
  description: string;

  @AutoMap()
  companyId: string;

  @AutoMap()
  payoutId: string;

  @AutoMap()
  payoutNumber: string;

  @AutoMap()
  bookingNumber: string;

  @AutoMap()
  billingFirstName: string;

  @AutoMap()
  billingLastName: string;

  @AutoMap()
  userFullName: string;

  @AutoMap()
  isSettled: boolean;

  @AutoMap()
  vendorDue: BookingTotalDto[];

  @AutoMap()
  platformDue: BookingTotalDto[];

  @AutoMap()
  deductionsBeforeTds: number;

  vendorTaxCollection: number;
}
