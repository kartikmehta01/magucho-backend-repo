import { JoiSchemaOptions, JoiSchema, CREATE } from 'nestjs-joi';
import { PriceOption } from './checkAvailability.dto';
import { BookingTotalDto } from 'src/modules/booking/dtos/booking-total.dto';
@JoiSchemaOptions({
  allowUnknown: false,
})
export class CheckoutTotalDto {
  name: string;
  companyId: string;
  locationState: string;
  taxSlabId: string;
  commissionRate: number;
  taxRate: number = 0;
  taxAmount: number = 0;
  primaryImageUrl: string;
  shortDescription: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime?: string;
  options?: PriceOption[];
  subTotal: number;
  totalQuantity: number;
  totals?: BookingTotalDto[];
}
