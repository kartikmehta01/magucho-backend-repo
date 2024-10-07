import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { VendorRequest } from '../../entities';
import { VendorRequestStatus } from 'src/common/types/vendor-request-status';
import { Role } from 'src/common/types/role';
import { VendorRequestDto } from '../dto/vendor-request.dto';
import { UserInfoDto } from 'src/modules/user/dto/user-info.dto';
import { CreateVendorDto } from '../dto/create-vendor.dto';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { ReferralRequestFilterDto } from '../dto/referral-request-filter.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { AssetType } from 'src/common/types/asset.type';

export interface VendorServiceInterface {
  createRequest(request: VendorRequestDto): Promise<VendorRequestDto>;
  findVendorRequestByEmail(
    email: string,
    skipId?: string,
  ): Promise<VendorRequest>;
  findAllRequests(
    filter: BaseFilterDto<VendorRequest>,
  ): Promise<PaginatedResponse<VendorRequestDto>>;
  updateRequestStatus(
    id: string,
    status: VendorRequestStatus,
    user: AuthPayload,
  ): Promise<VendorRequest>;
  findRequest(idOrSlug: string): Promise<VendorRequestDto>;
  create(data: CreateVendorDto, user: AuthPayload): Promise<UserInfoDto>;
  update(
    id: string,
    data: CreateVendorDto,
    user: AuthPayload,
  ): Promise<UserInfoDto>;

  getAssetReferralRequests(
    filter: ReferralRequestFilterDto,
    companyId: string,
  ): Promise<any>;

  updateReferralRequestStatus(
    referralId: string,
    updateReferralStatusDto: AssetReferralDto,
    updatedByUser: AuthPayload,
  ): Promise<AssetReferralDto>;

  removeReferralRequest(
    id: string,
    assetType: AssetType,
    user: AuthPayload,
  ): Promise<DeleteResponse>;

  getReferralRequestHistory(id: string): Promise<any>;
}
