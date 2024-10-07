export class BankVerificationResponse {
  active: AccountActiveStatus;
  reason: string;
  nameMatch: string;
  mobileMatch: string;
  signzyReferenceId: string;
  auditTrail: AuditTrail;
  nameMatchScore: string;
  bankTransfer: BankTransfer;
}

export enum AccountActiveStatus {
  YES = 'yes',
  NO = 'no',
}

class BankTransfer {
  response: string;
  bankRRN: string;
  beneName: string;
  beneMMID: string;
  beneMobile: string;
  beneIFSC: string;
}
class AuditTrail {
  nature: string;
  value: string;
  timestamp: string;
}
