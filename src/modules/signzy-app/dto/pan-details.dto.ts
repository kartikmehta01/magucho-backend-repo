export class PanDetailsDto {
  name: string;
  number: string;
  typeOfHolder: PanHolderType;
  isIndividual: boolean;
  isValid: boolean;
  firstName: string;
  middleName: string;
  lastName: string;
  title: string;
  panStatus: string;
  panStatusCode: PanStatusCode;
  aadhaarSeedingStatus: string;
  aadhaarSeedingStatusCode: string;
  lastUpdatedOn: string;
  individualTaxComplianceStatus: string;
  error?: any;
}
enum PanHolderType {
  INDIVIDUAL = 'Individual or Person',
  COMPANY = 'Company',
  HUF = 'HUF',
  FIRM = 'Firm',
  TRUST = 'Trust',
  AOP = 'Association of persons',
  BOI = 'Body of individuals',
  AJP = 'Artificial juridical person',
  LOCAL_AUTHORITY = 'Local authority',
  GOVT = 'Government',
}
enum PanStatusCode {
  E = 'VALID',
  F = 'FAKE',
  X = 'DEACTIVATED',
  D = 'DELETED',
  N = 'INVALID',
  EA = 'AMALGAMATION',
  EC = 'ACQUISITION',
  ED = 'DEATH',
  EI = 'DISSOLUTION',
  EL = 'LIQUIDATED',
  EM = 'MERGER',
  EP = 'PARTITION',
  ES = 'SPLIT',
  EU = 'UNDER LIQUIDATION',
  I = 'INOPERATIVE',
}
