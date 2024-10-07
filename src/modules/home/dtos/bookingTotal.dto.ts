import { JoiSchemaOptions, JoiSchema, CREATE } from 'nestjs-joi';
import { PriceOption } from './checkAvailability.dto';
@JoiSchemaOptions({
  allowUnknown: false,
})
export class BookingTotalDto {
  name: string;
  companyId: string;
  locationState: string;
  taxSlabId: string;
  primaryImageUrl: string;
  shortDescription: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime?: string;
  options?: PriceOption[];
  bookingAmount: number;
  totalQuantity: number;
}
