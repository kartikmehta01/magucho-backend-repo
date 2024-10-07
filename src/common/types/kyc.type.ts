import { ListItem } from './common.type';
import { OrganizationType } from './organization.type';

export enum KycType {
  AADHAAR = 'AADHAAR',
  PAN = 'PAN',
  GST = 'GST',
  CIN = 'CIN',
  PHONE = 'PHONE',
  BANK = 'BANK',
}
export enum KycAssetType {
  USER = 'USER',
  COMPANY = 'COMPANY',
}

export enum KycStep {
  INIT = 'INIT',
  GENERATE_OTP = 'GENERATE_OTP',
  VALIDATE = 'VALIDATE',
}

export const adharCardListItem: ListItem<KycType> = {
  value: KycType.AADHAAR,
  label: 'Adhar Card',
};
export const panCardListItem: ListItem<KycType> = {
  value: KycType.PAN,
  label: 'PAN',
};
export const gstListItem: ListItem<KycType> = {
  value: KycType.GST,
  label: 'GST',
};
// export const cinListItem: ListItem<KycType> = {
//   value: KycType.CIN,
//   label: 'CIN',
// };

export interface KycTypeInterface {
  organizationType: OrganizationType;
  item: ListItem<KycType>;
}

export const ADDRESS_PROOF_TYPE_LIST: ReadonlyArray<KycTypeInterface> = [
  {
    organizationType: OrganizationType.INDIVIDUAL,
    item: adharCardListItem,
  },
  {
    organizationType: OrganizationType.PROPRIETORSHIP,
    item: adharCardListItem,
  },
  {
    organizationType: OrganizationType.PROPRIETORSHIP,
    item: gstListItem,
  },
  // {
  //   organizationType: OrganizationType.PROPRIETORSHIP,
  //   item: cinListItem,
  // },
  {
    organizationType: OrganizationType.COMPANY_PARTNERSHIP,
    item: gstListItem,
  },
  // {
  //   organizationType: OrganizationType.COMPANY_PARTNERSHIP,
  //   item: cinListItem,
  // },
];

export function getAllAddressProofType(
  organizationType: OrganizationType,
): readonly KycTypeInterface[] {
  return ADDRESS_PROOF_TYPE_LIST.filter(
    (_) => _.organizationType == organizationType,
  );
}

export function getUserKycProofType(): ListItem<KycType>[] {
  return [adharCardListItem];
}

export const IDENTITY_PROOF_TYPE_LIST: ReadonlyArray<KycTypeInterface> = [
  {
    organizationType: OrganizationType.INDIVIDUAL,
    item: panCardListItem,
  },
  {
    organizationType: OrganizationType.PROPRIETORSHIP,
    item: panCardListItem,
  },
  {
    organizationType: OrganizationType.COMPANY_PARTNERSHIP,
    item: panCardListItem,
  },
];

export function getAllIdentityProofType(
  organizationType: OrganizationType,
): readonly KycTypeInterface[] {
  return IDENTITY_PROOF_TYPE_LIST.filter(
    (_) => _.organizationType == organizationType,
  );
}

export enum KycVerificationType {
  IDENTITY = 'IDENTITY',
  ADDRESS = 'ADDRESS',
}

export enum VerificationStatus {
  NOT_STARTED = 'NOT_STARTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  FAILED = 'FAILED',
}

export type ValidationResponse<X, Y> = {
  isValidated: boolean;
  matched: Partial<X>;
  unmatched: Array<keyof X | string>;
};

// export function validate<X, Y>(
//   src: X,
//   dest: Y,
//   keys: Array<[keyof X, keyof Y]>,
// ): ValidationResponse<X, Y> {
//   const matched: Partial<X> = {};
//   const unmatched: Array<keyof X> = [];

//   keys.forEach(([srcKey, destKey]) => {
//     const expectedVal = String(src[srcKey]).trim().toLowerCase();
//     const actualVal = String(dest[destKey]).trim().toLowerCase();
//     if (expectedVal === actualVal) {
//       matched[srcKey] = src[srcKey];
//     } else {
//       unmatched.push(srcKey);
//     }
//   });

//   return {
//     isValidated: unmatched.length === 0,
//     matched,
//     unmatched,
//   };
// }
