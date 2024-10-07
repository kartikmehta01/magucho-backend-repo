import { Role } from './role';

export enum UploadCategory {
  CATEGORY_IMAGE = 'CATEGORY_IMAGE',
  HERO_SECTION_IMAGE = 'HERO_SECTION_IMAGE',
  PROFILE_IMAGE = 'PROFILE_IMAGE',
  COMPANY_LOGO = 'COMPANY_LOGO',
  COMPANY_SIGNATURE = 'COMPANY_SIGNATURE',
  ASSET_IMAGE = 'ASSET_IMAGE',
  ASSET_DOCS = 'ASSET_DOCS',
  CERTIFICATE_LOGO = 'CERTIFICATE_LOGO',
}

export enum OperationType {
  getObject = 'getObject',
  putObject = 'putObject',
  deleteObject = 'deleteObject',
}

export const ALLOWED_UPLOAD_CATEGORY = Object.keys(UploadCategory).map(
  (key) => UploadCategory[key],
) as UploadCategory[];

const roleCategoryMapping: Record<Role, UploadCategory[]> = {
  ADMIN: [UploadCategory.CATEGORY_IMAGE, UploadCategory.HERO_SECTION_IMAGE],
  VENDOR: [
    UploadCategory.COMPANY_LOGO,
    UploadCategory.COMPANY_SIGNATURE,
    UploadCategory.ASSET_IMAGE,
    UploadCategory.ASSET_DOCS,
    UploadCategory.CERTIFICATE_LOGO,
  ],
  CUSTOMER: [UploadCategory.PROFILE_IMAGE],
  ADMIN_ASSOCIATE: [],
  VENDOR_ASSOCIATE: [],
};

export function isUploadCategoryAllowedForRole(
  role: Role,
  uploadCategory: UploadCategory,
): boolean {
  const allowedCategories = roleCategoryMapping[role];
  return allowedCategories.includes(uploadCategory);
}

const uploadCategoryOperationMapping: Record<UploadCategory, OperationType[]> =
  {
    CATEGORY_IMAGE: [OperationType.putObject],
    HERO_SECTION_IMAGE: [OperationType.putObject],
    PROFILE_IMAGE: [OperationType.putObject],
    COMPANY_LOGO: [OperationType.putObject],
    COMPANY_SIGNATURE: [OperationType.putObject],
    ASSET_IMAGE: [OperationType.putObject],
    ASSET_DOCS: [OperationType.putObject],
    CERTIFICATE_LOGO: [OperationType.putObject],
  };

export function isOperationAllowedForUploadCategory(
  uploadCategory: UploadCategory,
  operationType: OperationType,
): boolean {
  const allowedOperations = uploadCategoryOperationMapping[uploadCategory];
  return allowedOperations.includes(operationType);
}
