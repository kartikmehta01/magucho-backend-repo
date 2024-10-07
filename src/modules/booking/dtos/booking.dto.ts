import { AutoMap } from '@automapper/classes';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { BookingTotalDto } from './booking-total.dto';
import { AssetRefundPolicyDto } from 'src/common/dtos/asset-refund-policy.dto';

export class BookingDto {
  @AutoMap()
  createdAt: Date;

  @AutoMap()
  total: number;

  @AutoMap()
  bookingNumber: string;

  @AutoMap()
  status: BookingStatusType;

  @AutoMap()
  assetName: string;

  assetImage: string;

  @AutoMap()
  assetType: string;

  @AutoMap()
  email: string;

  @AutoMap()
  countryCode: string;

  @AutoMap()
  contactNumber: string;

  @AutoMap()
  phoneNumber: string;

  @AutoMap()
  fullName: string;

  @AutoMap()
  firstName: string;

  @AutoMap()
  lastName: string;

  @AutoMap()
  billingFirstName: string;

  @AutoMap()
  billingLastName: string;

  @AutoMap()
  billingAddress1: string;

  @AutoMap()
  billingAddress2: string;

  @AutoMap()
  billingCity: string;

  @AutoMap()
  billingState: string;

  @AutoMap()
  billingCountry: string;

  @AutoMap()
  billingPostalCode: string;

  @AutoMap()
  isGift: boolean;

  @AutoMap()
  comment: string;

  @AutoMap()
  userId: string;

  bookingDate: Date;

  @AutoMap()
  bookingTotal: BookingTotalDto[];

  //TODO: Sanitize for user
  @AutoMap()
  id: string;

  @AutoMap()
  updatedAt: Date;

  @AutoMap()
  companyId: string;

  @AutoMap()
  companyName: string;

  @AutoMap()
  companySlug: string;

  @AutoMap()
  assetPrimaryImage: string;

  @AutoMap()
  shortDescription: string;

  @AutoMap()
  paymentStatus: string;

  @AutoMap()
  paymentMethod: string;

  @AutoMap()
  assetId: string;

  @AutoMap()
  invoiceDate: Date;

  @AutoMap()
  basePath: string;

  @AutoMap()
  fileName: string;

  @AutoMap()
  invoiceNumber: string;

  @AutoMap()
  invoiceBasePath: string;

  @AutoMap()
  invoiceFileName: string;

  @AutoMap()
  refundPolicies: AssetRefundPolicyDto[];

  @AutoMap()
  refundRemarks: string;

  closureDate: Date;
  isGstRegisteredVendor: boolean;
  schedule: BookingScheduleDto;
  options: BookingOptionDto[];
}

export class BookingScheduleDto {
  @AutoMap()
  startDate: Date;
  @AutoMap()
  endDate: Date;
  @AutoMap()
  startTime: string;
  @AutoMap()
  endTime: string;
  isOnlySlot: boolean;
}

export class BookingOptionDto {
  @AutoMap()
  name: string;

  @AutoMap()
  price: number;

  @AutoMap()
  quantity: number;
}
