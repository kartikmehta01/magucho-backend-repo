import { ListItem } from './common.type';

export enum OrganizationType {
  COMPANY_PARTNERSHIP = 'COMPANY_PARTNERSHIP',
  PROPRIETORSHIP = 'PROPRIETORSHIP',
  INDIVIDUAL = 'INDIVIDUAL',
}

export const OrganizationTypeList: ListItem<OrganizationType>[] = [
  { value: OrganizationType.COMPANY_PARTNERSHIP, label: 'Company/Partnership' },
  {
    value: OrganizationType.PROPRIETORSHIP,
    label: 'Proprietorship',
  },
  { value: OrganizationType.INDIVIDUAL, label: 'Individual' },
];
