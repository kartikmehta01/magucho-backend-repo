import { AutoMap } from '@automapper/classes';

export class AssetReferralRequestDto {
  @AutoMap()
  id: string;

  @AutoMap()
  userId: string;

  @AutoMap()
  assetId: string;

  @AutoMap()
  assetType: string;

  @AutoMap()
  message: string;

  @AutoMap()
  source: Date;

  @AutoMap()
  requestStatus: Date;

  @AutoMap()
  companyId: Date;

  fullName: string;

  @AutoMap()
  email: string;

  @AutoMap()
  assetName: string;

  @AutoMap()
  updatedAt: Date;

  @AutoMap()
  slug: string;

  @AutoMap()
  primaryImagePublicUrl: string;
}
