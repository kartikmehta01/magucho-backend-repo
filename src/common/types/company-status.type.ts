export enum CompanyStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export const ALLOWED_LISTING_STATUS = Object.keys(CompanyStatus).map(
  (status) => CompanyStatus[status],
) as CompanyStatus[];
