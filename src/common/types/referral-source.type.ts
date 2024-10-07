export enum ReferralSourceType {
  REFERRAL = 'REFERRAL',
  WEBSITE = 'WEBSITE',
  WHITELIST = 'WHITELIST',
}

export const ALLOWED_REFERRAL_SOURCE_TYPE = Object.keys(ReferralSourceType).map(
  (action) => ReferralSourceType[action],
) as ReferralSourceType[];
