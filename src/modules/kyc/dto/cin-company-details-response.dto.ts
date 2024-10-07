import { AutoMap } from '@automapper/classes';

export class CinCompanyDetailsResponseDto {
  numberOfMembers: string;
  subCategory: string;
  class: string;
  companyType: string;
  companyName: string;
  paidUpCapital: string;
  authorisedCapital: string;
  whetherListed: string;
  dateOfIncorporation: string;
  registrationNumber: string;
  registeredAddress: string;
  activeCompliance: string;
  category: string;
  status: string;
  cin: string;
  rocOffice: string;
  addressOtherThanRegisteredOffice: string;
  emailId: string;
  splitAddress: SplitAddress;
}

export class SplitAddress {
  @AutoMap()
  name?: string;
  district: string[];
  state: string[][];
  city: string[];
  pincode: string;
  @AutoMap()
  country: string[];
  addressLine: string;
}

export class Director {
  din_number: string;
  director_name: string;
  start_date: string;
  end_date: string;
  surrendered_din?: any;
}

export class Charge {
  assets_under_charge: string;
  charge_amount: string;
  date_of_creation: string;
  date_of_modification: string;
  status: string;
}
