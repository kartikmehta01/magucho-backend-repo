import { SplitAddress } from './cin-company-details-response.dto';

export class GstDetailsResponseDto {
  gstin: string;
  gstnDetailed: GstnDetailed;
}

class GstnDetailed {
  constitutionOfBusiness: string;
  legalNameOfBusiness: string;
  tradeNameOfBusiness: string;
  centreJurisdiction: string;
  stateJurisdiction: string;
  registrationDate: string;
  taxPayerDate: string;
  taxPayerType: string;
  gstinStatus: string;
  cancellationDate: string;
  natureOfBusinessActivities: string[];
  directorNames: string[];
  principalPlaceAddress: GstnPrincipalPlaceAddress;
}

class GstnPrincipalPlaceAddress {
  emailId: string;
  address: string;
  natureOfBusiness: string;
  mobile: string;
  lastUpdatedDate: string;
  splitAddress: SplitAddress;
}
