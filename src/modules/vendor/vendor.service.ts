import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { VendorRequestDto } from './dto/vendor-request.dto';
import { DeepPartial, In, IsNull, Not } from 'typeorm';
import { VendorServiceInterface } from './interfaces/vendor.service.interface';
import { VendorRequestRepository } from 'src/repositories/vendor-request.repository';
import { Company, ReferralHistory, User, VendorRequest } from '../entities';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { PAGINATION } from 'src/common/constants';
import {
  VendorRequestStatus,
  isRequestStatusAllowedForRole,
  isRequestStatusAllowedForUpdate,
} from 'src/common/types/vendor-request-status';
import { Role } from 'src/common/types/role';
import { generatePassword } from 'src/common/helpers/string.helper';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { UserInfoDto } from '../user/dto/user-info.dto';
import { UserServiceInterface } from '../user/interfaces/user.service.interface';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { AuthPayload, AuthType } from 'src/authentication/dto/auth-data';
import { EmailHelper } from 'src/mails/email.helper';
import { password } from 'src/common/utility';
import { ClassProperty } from 'src/common/types/common.type';
import { ReferralViewRepository } from 'src/repositories/referral-view.repository';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { TrainingReferralRepository } from 'src/repositories/training-referral.repository';
import { AssetType } from 'src/common/types/asset.type';
import { ProductReferralRepository } from 'src/repositories/product-referral.repository';
import { ExperienceReferralRepository } from 'src/repositories/experience-referral.repository';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { ReferralRequestFilterDto } from './dto/referral-request-filter.dto';
import { ReferralView } from './entities/referral-view.entity';
import { AssetReferralRequestDto } from 'src/common/dtos/asset-referral-request.dto';
import { ReferralHistoryRepository } from 'src/repositories/referral-history.repository';
import { ReferralHistoryDto } from './dto/referral-history.dto';
import { KycService } from '../kyc/kyc.service';
import { CompanyService } from '../company/company.service';
import { ContactDto } from '../company/dto/contact.dto';
import { CompanyContactRepository } from 'src/repositories/company-contact.repository';
import { getNow } from 'src/common/helpers/date-time.helper';
import { FRONTEND_URL } from 'src/config/app/application.config';

@Injectable()
export class VendorService implements VendorServiceInterface {
  constructor(
    @Inject('VendorRequestRepositoryInterface')
    public readonly vendorRequestRepository: VendorRequestRepository,
    @Inject('UserServiceInterface')
    private readonly userService: UserServiceInterface,
    private readonly referralViewRepository: ReferralViewRepository,
    private readonly trainingReferralRepository: TrainingReferralRepository,
    private readonly productReferralRepository: ProductReferralRepository,
    private readonly experienceReferralRepository: ExperienceReferralRepository,
    private readonly referralHistoryRepository: ReferralHistoryRepository,
    private readonly companyContactRepository: CompanyContactRepository,
    @Inject('KycServiceInterface')
    private readonly kycService: KycService,
    @Inject('CompanyServiceInterface')
    private readonly companyService: CompanyService,
    @InjectMapper() private readonly vendorMapper: Mapper,
    @InjectMapper() private readonly userMapper: Mapper,
  ) {}

  async findVendorRequestByEmail(email: string, skipId?: string) {
    return this.vendorRequestRepository.findOne({
      where: [
        {
          email,
          status: Not(VendorRequestStatus.REJECTED),
        },
        {
          status: Not(VendorRequestStatus.REJECTED),
          company: { email: email },
        },
      ],
      relations: { company: true },
    });
  }

  async createRequest(data: VendorRequestDto) {
    const existingVendorRequest = await this.findVendorRequestByEmail(
      data.email,
    );
    if (existingVendorRequest) {
      throw new BadRequestException(`Email already exists!`);
    }

    const vendorRequest = await this.vendorMapper.mapAsync(
      data,
      VendorRequestDto,
      VendorRequest,
    );
    const vendor_ = await this.vendorRequestRepository.save(vendorRequest);

    // Send Mail to Admin and Vendor
    EmailHelper.getInstance().sendVendorRequestMail(vendor_, Role.ADMIN);
    EmailHelper.getInstance().sendVendorRequestMail(vendor_, Role.VENDOR);
    return data;
  }

  async findAllRequests(
    filter: BaseFilterDto<VendorRequest>,
  ): Promise<PaginatedResponse<VendorRequestDto>> {
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];
    filter.relations = {
      company: [
        'displayName',
        'name',
        'organizationType',
        'businessIndustry',
        'email',
        'countryCode',
        'contactNumber',
        'gstNumber',
        'description',
        'isIdentityVerified',
        'isAddressVerified',
      ] as ClassProperty<Company>,
    };
    const builder = this.vendorRequestRepository.advanceFilterBuilder(filter);
    const totalCount = await builder.getCount();
    const requests = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.vendorMapper.mapArrayAsync(
        requests,
        VendorRequest,
        VendorRequestDto,
      ),
    };
  }

  async updateRequestStatus(
    id: string,
    status: VendorRequestStatus,
    user: AuthPayload,
  ) {
    if (!isRequestStatusAllowedForRole(user.active_role, status)) {
      throw new UnauthorizedException(
        'You are not authorized to perform this action',
      );
    }

    const vendorRequest =
      await this.vendorRequestRepository.findOneOrThrowError({
        where: { id },
        relations: { company: true, vendor: true },
      });

    if (!isRequestStatusAllowedForUpdate(vendorRequest.status, status)) {
      throw new BadRequestException(`Update to ${status} not allowed.`);
    }

    if (
      status === VendorRequestStatus.SUBMITTED &&
      (!vendorRequest.company.isIdentityVerified ||
        !vendorRequest.company.isAddressVerified)
    ) {
      throw new UnauthorizedException('KYB not completed');
    }

    // Check if company with same name exists
    if (status === VendorRequestStatus.APPROVED) {
      await this.companyService.isCompanyExist(
        vendorRequest.company.name,
        vendorRequest.company.displayName,
        vendorRequest.company.organizationType,
      );
    }

    //: Partial<VendorRequest> ={status }
    let generatedPassword: string;
    switch (status) {
      case VendorRequestStatus.APPROVED:
        vendorRequest.company.isApproved = true;
        vendorRequest.company.memberSince = new Date();
        break;
      case VendorRequestStatus.INVITED:
        if (!vendorRequest.companyId || !vendorRequest.vendorId) {
          throw new BadRequestException(
            'Invalid request, Create company and vendor first',
          );
        }
        generatedPassword =
          vendorRequest.vendor.authType === AuthType.Password
            ? null
            : generatePassword({ maxLength: 12 });
        if (generatedPassword) {
          await this.userService.update(
            { id: vendorRequest.vendorId },
            {
              password: password(generatedPassword),
            },
            user.id,
          );
        }
        break;
      case VendorRequestStatus.REJECTED:
        if (vendorRequest.company) {
          const companyId = vendorRequest.company.id;

          await this.companyService.delete(companyId);
          vendorRequest.companyId = null;
          vendorRequest.company = null;
        }
        break;
      default:
        break;
    }

    vendorRequest.status = status;
    const result = await this.vendorRequestRepository.save(vendorRequest);

    // Send Mail
    if (status === VendorRequestStatus.INVITED) {
      await EmailHelper.getInstance().sendInviteVendorMail({
        username: vendorRequest.vendor.firstName,
        firstName: vendorRequest.vendor.firstName,
        email: vendorRequest.vendor.email,
        password: generatedPassword,
      });
    } else {
      await EmailHelper.getInstance().sendUpdateStatusMail(
        status,
        user.active_role,
        'Business',
        vendorRequest.vendor?.email ?? vendorRequest.email,
        vendorRequest.company?.name ?? vendorRequest.name,
        vendorRequest.vendor?.firstName ?? vendorRequest.name,
      );
    }
    // BUG: Should password be returned from here??
    return result;
  }

  async findRequest(id: string): Promise<VendorRequestDto> {
    const vendorRequest =
      await this.vendorRequestRepository.findOneOrThrowError({
        where: { id },
        relations: {
          company: true,
          vendor: true,
        },
      });
    if (!vendorRequest) {
      throw new BadRequestException('Vendor Request not found');
    }
    if (vendorRequest.company) {
      await this.kycService.getApprovedVerificationList(
        vendorRequest.company.id,
      );
    }

    const mappedVendorRequest = await this.vendorMapper.mapAsync(
      vendorRequest,
      VendorRequest,
      VendorRequestDto,
    );
    if (vendorRequest.company) {
      mappedVendorRequest.verifications =
        await this.kycService.getApprovedVerificationList(
          vendorRequest.company.id,
        );
    }

    return mappedVendorRequest;
  }

  async create(data: CreateVendorDto, user: AuthPayload): Promise<UserInfoDto> {
    data.isEmailVerified = true;
    var vendorRequest = await this.vendorRequestRepository.findOneOrThrowError({
      where: { id: data.requestId },
    });
    if (!vendorRequest || !vendorRequest.companyId) {
      throw new BadRequestException('Vendor Request or Company not found');
    }
    if (vendorRequest.vendorId) {
      throw new BadRequestException('Vendor already created');
    }
    data.companyId = vendorRequest.companyId;
    data.userType = Role.VENDOR;
    data.authType = AuthType.OneTimePassword;
    data.isVendor = true;

    const userInfo = await this.userService.create(data);
    const contact = await this.vendorMapper.mapAsync(
      userInfo,
      UserInfoDto,
      ContactDto,
    );
    contact.companyId = data.companyId;
    contact.isAdmin = true;
    await this.companyService.createContact(contact, user, data.companyId);

    await this.vendorRequestRepository.update(
      { id: data.requestId },
      { status: VendorRequestStatus.INVITE_READY, vendorId: userInfo.id },
    );
    return userInfo;
  }

  async update(
    id: string,
    data: CreateVendorDto,
    user: AuthPayload,
  ): Promise<UserInfoDto> {
    const { ...userData } = data;
    const updates: DeepPartial<User> = {
      ...userData,
      updatedById: user.id,
      id: id,
    };
    const contact: DeepPartial<ContactDto> = {};
    const updatedUser = await this.userService.update(
      { id: id },
      { ...updates, updatedById: user.id },
    );
    if (
      data.contactNumber ||
      data.countryCode ||
      data.firstName ||
      data.lastName
    ) {
      const company = await this.getCompanyByVendorId(id);
      if (data.contactNumber) {
        contact.contactNumber = data.contactNumber;
      }
      if (data.countryCode) {
        contact.countryCode = data.countryCode;
      }
      updates.firstName = updatedUser.firstName;
      updates.lastName = updatedUser.lastName;
      contact.name = [updatedUser.firstName, updatedUser.lastName].join(' ');
      await this.companyContactRepository.update(
        { companyId: company.id, isAdmin: true },
        { ...contact, updatedById: user.id },
      );
    }
    return await this.userMapper.mapAsync(updates, User, UserInfoDto);
  }

  async getAssetReferralRequests(
    filter: ReferralRequestFilterDto,
    companyId: string,
  ): Promise<any> {
    // const page = filter.page ?? PAGINATION.PAGE;
    // const pageSize = filter.pageSize ?? PAGINATION.LIMIT;

    filter.where.companyId = companyId;
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];

    if (filter.requestStatus) {
      filter.where.requestStatus = filter.requestStatus;
    }
    if (filter.source && !filter.where.source) {
      filter.where.source = filter.source;
    }
    let fullname;
    if (filter.where?.['fullName']) {
      fullname = filter.where?.['fullName'];
      delete filter.where['fullName'];
    }

    const builder = this.referralViewRepository.advanceFilterBuilder(filter);
    if (fullname) {
      builder.andWhere(
        `CONCAT_WS(' ', al.firstName, al.lastName) ILIKE :fullname`,
        { fullname: `%${fullname.replace('$like', '')}%` },
      );
    }

    const totalCount = await builder.getCount();
    const vendorReferrals = await builder.getMany();

    const mappedVendorReferrals = await this.vendorMapper.mapArrayAsync(
      vendorReferrals,
      ReferralView,
      AssetReferralRequestDto,
    );

    return {
      totalCount,
      page: filter.page,
      limit: filter.limit,
      rows: mappedVendorReferrals,
    };
  }

  async updateReferralRequestStatus(
    referralId: string,
    record: AssetReferralDto,
    updatedByUser: AuthPayload,
  ): Promise<AssetReferralDto> {
    //
    let userEmail;
    let assetName;
    let assetUrl;

    switch (record.assetType) {
      case AssetType.TRAINING: {
        const trainingReferral =
          await this.trainingReferralRepository.findOneOrThrowError({
            where: { id: referralId },
            select: {
              id: true,
              email: true,
              training: { name: true, slug: true },
            },
            relations: { training: true },
          });
        userEmail = trainingReferral.email;
        assetName = trainingReferral.training.name;
        assetUrl = FRONTEND_URL + '/training/' + trainingReferral.training.slug;

        const updatedTrainingReferral =
          await this.trainingReferralRepository.update(referralId, {
            id: referralId,
            requestStatus: record.requestStatus,
            updatedById: updatedByUser.id,
          });

        break;
      }
      case AssetType.EXPERIENCE: {
        const experienceReferral =
          await this.experienceReferralRepository.findOneOrThrowError({
            where: { id: referralId },
            select: {
              id: true,
              email: true,
              experience: { name: true, slug: true },
            },
            relations: { experience: true },
          });
        userEmail = experienceReferral.email;
        assetName = experienceReferral.experience.name;
        assetUrl =
          FRONTEND_URL + '/experience/' + experienceReferral.experience.slug;

        const updatedExperienceReferral =
          await this.experienceReferralRepository.update(referralId, {
            id: referralId,
            requestStatus: record.requestStatus,
            updatedById: updatedByUser.id,
          });

        break;
      }
      case AssetType.PRODUCT: {
        const productReferral =
          await this.productReferralRepository.findOneOrThrowError({
            where: { id: referralId },
            select: {
              id: true,
              email: true,
              product: { name: true, slug: true },
            },
            relations: { product: true },
          });
        userEmail = productReferral.email;
        assetName = productReferral.product.name;
        assetUrl = FRONTEND_URL + '/product/' + productReferral.product.slug;

        const updatedProductReferral =
          await this.productReferralRepository.update(referralId, {
            id: referralId,
            requestStatus: record.requestStatus,
            updatedById: updatedByUser.id,
          });

        break;
      }
    }

    // Send Email to User
    EmailHelper.getInstance().sendUpdateReferralRequestStatusMail(
      record.requestStatus,
      record.assetType,
      userEmail,
      assetName,
      assetUrl,
      Role.CUSTOMER,
    );
    // Send Email to Vendor
    EmailHelper.getInstance().sendUpdateReferralRequestStatusMail(
      record.requestStatus,
      record.assetType,
      updatedByUser.email,
      assetName,
      assetUrl,
      Role.VENDOR,
    );

    return record;
  }

  async removeReferralRequest(
    id: string,
    assetType: AssetType,
    user: AuthPayload,
  ): Promise<DeleteResponse> {
    let deletedAsset;
    let request;
    // BUG : Don't allow vendor to delete if source is not WHITELIST
    switch (assetType) {
      case AssetType.PRODUCT:
        request = await this.productReferralRepository.findOneByIdOrThrowError(
          id,
        );
        deletedAsset = await this.productReferralRepository.softRemoveWithAudit(
          request,
          user.id,
        );
        break;
      case AssetType.TRAINING:
        request = await this.trainingReferralRepository.findOneByIdOrThrowError(
          id,
        );
        deletedAsset =
          await this.trainingReferralRepository.softRemoveWithAudit(
            request,
            user.id,
          );
        break;
      case AssetType.EXPERIENCE:
        request =
          await this.experienceReferralRepository.findOneByIdOrThrowError(id);
        deletedAsset =
          await this.experienceReferralRepository.softRemoveWithAudit(
            request,
            user.id,
          );
        break;
    }
    return { deletedId: deletedAsset?.id };
  }

  async getReferralRequestHistory(referralId: string): Promise<any> {
    const referralHistory = await this.referralHistoryRepository.findAll({
      where: { referralId: referralId },
      select: { createdBy: { email: true, firstName: true, lastName: true } },
      relations: { createdBy: true },
      order: { createdAt: 'DESC' },
    });

    const mappedReferralHistory = await this.vendorMapper.mapArrayAsync(
      referralHistory,
      ReferralHistory,
      ReferralHistoryDto,
    );

    return mappedReferralHistory;
  }

  async getCompanyByVendorId(vendorId: string) {
    const vendorRequest =
      await this.vendorRequestRepository.findOneOrThrowError({
        where: { vendorId },
        relations: { company: true },
        select: ['company'],
      });
    return vendorRequest.company;
  }
}
