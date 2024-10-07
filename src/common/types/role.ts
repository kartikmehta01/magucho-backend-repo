export enum Role {
  ADMIN = 'ADMIN',
  ADMIN_ASSOCIATE = 'ADMIN_ASSOCIATE',
  VENDOR = 'VENDOR',
  VENDOR_ASSOCIATE = 'VENDOR_ASSOCIATE',
  CUSTOMER = 'CUSTOMER',
}

export const ALLOWED_ROLES = Object.keys(Role).map(
  (role) => Role[role],
) as Role[];
