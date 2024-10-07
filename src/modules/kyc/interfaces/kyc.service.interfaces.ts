import { AxiosResponse } from 'axios';
import { ValidateIdentityDto } from '../dto/validate-identity.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { KycAssetType } from 'src/common/types/kyc.type';
import {
  CompanyValidationListDto,
  UserValidationListDto,
} from '../dto/validation-list.dto';
import {
  CompanyVerificationDto,
  UserVerificationDto,
  VerificationItemDto,
} from '../dto/verification.dto';
import { BankVerificationDto } from '../dto/bank-verification.dto';
import { PhoneVerificationDto } from '../dto/phone-verification.dto';

export interface KycServiceInterface {
  getValidationList(companyId: string): Promise<CompanyValidationListDto>;

  validate(
    data: ValidateIdentityDto,
    user: AuthPayload,
    asset: KycAssetType,
  ): Promise<AxiosResponse<any>>;

  findVerificationByCompany(
    companyId: string,
  ): Promise<PaginatedResponse<CompanyVerificationDto>>;

  resetVerificationCount(verificationId: string): Promise<any>;

  resetUserVerificationCount(verificationId: string): Promise<any>;

  findVerificationDetails(id: string): Promise<CompanyVerificationDto>;

  updateCompanyVerification(
    updateDto: CompanyVerificationDto,
    companyId: string,
    adminId: string,
  ): Promise<any>;

  getUserValidationList(userId: string): Promise<UserValidationListDto>;

  findVerificationByUser(
    userId: string,
  ): Promise<PaginatedResponse<UserVerificationDto>>;

  findUserVerificationDetails(id: string): Promise<UserVerificationDto>;

  getApprovedVerificationList(
    companyId: string,
  ): Promise<VerificationItemDto[]>;

  getApprovedUserVerificationList(
    userId: string,
  ): Promise<VerificationItemDto[]>;

  verifyBankAccount(data: BankVerificationDto, user: AuthPayload);

  verifyPhone(data: PhoneVerificationDto);
}
