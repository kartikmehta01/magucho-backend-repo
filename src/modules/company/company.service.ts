import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { CreateCompanyDto } from './dto/create-company.dto';
import { CompanyServiceInterface } from './interfaces/company.service.interface';
import { Company } from './entities/company.entity';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { MESSAGE, PAGINATION, SCHEMA_VALIDATIONS } from 'src/common/constants';
import { ClassProperty, ValueLabelPair } from 'src/common/types/common.type';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { ViewCompanyDto } from './dto/view-company.dto';
import {
  DeepPartial,
  FindManyOptions,
  FindOptionsWhere,
  ILike,
  In,
  Not,
} from 'typeorm';
import { VendorRequestRepository } from 'src/repositories/vendor-request.repository';
import { VendorRequestStatus } from 'src/common/types/vendor-request-status';
import {
  CompanyAddress,
  CompanyBankAccount,
  Experience,
  Product,
  SchedularProcess,
  Training,
  User,
  VendorRequest,
} from '../entities';
import { getfilterCondition } from 'src/common/helpers/string.helper';
import { OrganizationType } from 'src/common/types/organization.type';
import { CreateVendorDto } from '../vendor/dto/create-vendor.dto';
import {
  CompanyAddressRepository,
  ExperienceRepository,
  ProductRepository,
  TrainingRepository,
  UserRepository,
  UserRoleCompanyRepository,
  CompanyBankAccountRepository,
  BookingRepository,
  CompanyRepository,
} from 'src/repositories';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { Role } from 'src/common/types/role';
import { AuthPayload, AuthType } from 'src/authentication/dto/auth-data';
import { UserServiceInterface } from '../user/interfaces/user.service.interface';
import { UpdateAssetStatusDto } from 'src/common/dtos/update-asset-status.dto';
import { CompanyProfileDto } from './dto/company-profile.dto';
import { AddressDto } from 'src/common/dtos/address.dto';
import {
  containsKeys,
  generateValueLabelArray,
  isCompanyApproved,
} from 'src/common/utility';
import { CompanyContactRepository } from 'src/repositories/company-contact.repository';
import { ContactDto } from './dto/contact.dto';
import { CompanyContact } from './entities/company-contact.entity';
import { BankAccountDto } from 'src/common/dtos/bank-account.dto';
import { UserInfoDto } from '../user/dto/user-info.dto';
import { KycType, VerificationStatus } from 'src/common/types/kyc.type';
import { CompanyVerificationRepository } from 'src/repositories/company-verification.repository';
import { CompanyRatingsViewRepository } from 'src/repositories/company-ratings-view.repository';
import { EntityPartial } from 'src/common/entities/entity.partial';
import { SelectionFilterDto } from 'src/common/dtos/selection-filter.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import { ExperienceServiceInterface } from '../experience/interfaces/experience.service.interface';
import { TrainingServiceInterface } from '../training/interfaces/training.service.interface';
import { CompanyStatusDto } from './dto/company-status.dto';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { getNow, getToday } from 'src/common/helpers/date-time.helper';
import * as moment from 'moment-timezone';
import { RefundRequestStatus } from 'src/common/types/refund-request-status';
import {
  CompanyDashboardDto,
  CompanyDashboardLabels,
} from './dto/company-dashboard.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';
import { AppConfigService } from 'src/config/app/config.service';
import { SchedularServiceInterface } from '../schedular/interfaces/schedular.service.interface';
import {
  SchedularProcessStatus,
  SchedularProcessType,
} from 'src/common/types/schedular-process.type';
import { BankVerificationRepository } from 'src/repositories/bank-verification.repository';
import { ADMIN_ID } from 'src/database/seed-constants';
import slugify from 'slugify';

@Injectable()
export class CompanyService implements CompanyServiceInterface {
  constructor(
    private readonly appConfigService: AppConfigService,
    public readonly companyRepository: CompanyRepository,
    @Inject('VendorRequestRepositoryInterface')
    public readonly vendorRequestRepository: VendorRequestRepository,
    @Inject('UserRepositoryInterface')
    public readonly userRepository: UserRepository,
    @Inject('UserServiceInterface')
    private readonly userService: UserServiceInterface,
    private readonly companyAddressRepository: CompanyAddressRepository,
    private readonly companyContactRepository: CompanyContactRepository,
    private readonly userRoleCompanyRepository: UserRoleCompanyRepository,
    private readonly productRepository: ProductRepository,
    private readonly trainingRepository: TrainingRepository,
    private readonly experienceRepository: ExperienceRepository,
    @Inject('ExperienceServiceInterface')
    private readonly experienceService: ExperienceServiceInterface,
    @Inject('TrainingServiceInterface')
    private readonly trainingService: TrainingServiceInterface,
    private readonly companyBankAccountRepository: CompanyBankAccountRepository,
    private readonly companyRatingsViewRepository: CompanyRatingsViewRepository,
    private readonly companyVerificationRepository: CompanyVerificationRepository,
    private readonly bankVerificationRepository: BankVerificationRepository,
    private readonly bookingRepository: BookingRepository,
    @InjectMapper() private readonly companyMapper: Mapper,
    @Inject('SchedularServiceInterface')
    private readonly schedulerService: SchedularServiceInterface,
  ) {}

  async isCompanyExist(
    name: string,
    displayName: string,
    orgType: OrganizationType,
  ): Promise<void> {
    const condtion: FindOptionsWhere<Company>[] = [
      { displayName: displayName, isApproved: true },
    ];
    if (orgType !== OrganizationType.INDIVIDUAL) {
      condtion.push({ name: name, isApproved: true });
    }
    const existingCompany = await this.companyRepository.findOne({
      where: condtion,
    });
    if (existingCompany) {
      throw new BadRequestException(
        'Company with same Name or Display Name already exists',
      );
    }
  }

  async create(
    data: CreateCompanyDto,
    createdByUserId: string,
  ): Promise<ViewCompanyDto> {
    let vendorRequestStatus = VendorRequestStatus.IN_PROCESS;

    // Check if company with same name exists
    await this.isCompanyExist(
      data.name,
      data.displayName,
      data.organizationType,
    );

    const duplicateCompany = await this.companyRepository.repo.exist({
      where: {
        email: data.email,
      },
    });
    if (duplicateCompany) {
      throw new BadRequestException('Company with same email already exists');
    }

    // Create Company
    var company = await this.companyMapper.mapAsync(
      data,
      CreateCompanyDto,
      Company,
    );
    company.isApproved = !data.requestId;
    company = await this.companyRepository.saveWithAudit(
      company,
      createdByUserId,
    );

    let user;
    if (data.organizationType === OrganizationType.INDIVIDUAL) {
      const vendor =
        (await this.userRepository.findByCondition({ email: data.email })) ??
        new CreateUserDto();
      (vendor as CreateUserDto).userType = Role.VENDOR;
      (vendor as CreateUserDto).companyId = company.id;
      (vendor as CreateUserDto).isVendor = true;
      if (vendor instanceof User) {
        (vendor as CreateUserDto).isExistingUser = true;
        vendor.authType =
          vendor.authType === AuthType.Password
            ? vendor.authType
            : AuthType.OneTimePassword;
        vendor.countryCode = vendor.countryCode ?? company.countryCode;
        vendor.contactNumber = vendor.contactNumber ?? company.contactNumber;
      } else {
        const words = company.name.split(' ');
        vendor.firstName = words[0];
        vendor.lastName = words.length > 1 ? words.slice(1).join(' ') : null;
        vendor.countryCode = company.countryCode;
        vendor.contactNumber = company.contactNumber;
        vendor.isEmailVerified = true;
        vendor.authType = AuthType.OneTimePassword;
        vendor.email = company.email;
      }
      vendorRequestStatus = VendorRequestStatus.INVITE_READY;
      user = await this.userService.create(vendor);
      const contact = await this.companyMapper.mapAsync(
        user,
        UserInfoDto,
        ContactDto,
      );
      contact.companyId = company.id;
      contact.isAdmin = true;
      await this.createContact(contact, user, company.id);
    }

    if (data.requestId) {
      await this.vendorRequestRepository.update(
        { id: data.requestId },
        {
          company: company,
          status: vendorRequestStatus,
          vendorId: user ? user.id : null,
        },
      );
    }

    return this.companyMapper.mapAsync(company, Company, ViewCompanyDto);
  }

  async getCompanyRatings() {
    return this.companyRatingsViewRepository.repo
      .createQueryBuilder('companyRatingsView')
      .select('companyRatingsView.companyId', 'id')
      .addSelect(
        'ROUND(COALESCE( CAST(SUM(companyRatingsView.ratingsSum) AS DECIMAL) /NULLIF(SUM(companyRatingsView.ratingsCount), 0), 0),2)',
        'avgRating',
      )
      .groupBy('companyRatingsView.companyId')
      .getRawMany<EntityPartial<Company>>();
  }

  // async getTrainingRatings() {
  //   return this.trainingRepository.repo
  //     .createQueryBuilder('training')
  //     .select('training.id', 'id')
  //     .addSelect(
  //       'ROUND(COALESCE( CAST(SUM(training.ratingsSum) AS DECIMAL) /NULLIF(SUM(training.ratingsCount), 0), 0),2)',
  //       'avgRating',
  //     )
  //     .groupBy('training.id')
  //     .getRawMany<EntityPartial<Training>>();
  // }

  // async getProductRatings() {
  //   return this.productRepository.repo
  //     .createQueryBuilder('product')
  //     .select('product.id', 'id')
  //     .addSelect(
  //       'ROUND(COALESCE( CAST(SUM(product.ratingsSum) AS DECIMAL) /NULLIF(SUM(product.ratingsCount), 0), 0),2)',
  //       'avgRating',
  //     )
  //     .groupBy('product.id')
  //     .getRawMany<EntityPartial<Product>>();
  // }

  // async getExperienceRatings() {
  //   return this.experienceRepository.repo
  //     .createQueryBuilder('experience')
  //     .select('experience.id', 'id')
  //     .addSelect(
  //       'ROUND(COALESCE( CAST(SUM(experience.ratingsSum) AS DECIMAL) /NULLIF(SUM(experience.ratingsCount), 0), 0),2)',
  //       'avgRating',
  //     )
  //     .groupBy('experience.id')
  //     .getRawMany<EntityPartial<Experience>>();
  // }

  // async getUserRatings() {
  //   return this.userRepository.repo
  //     .createQueryBuilder('user')
  //     .select('user.id', 'id')
  //     .addSelect(
  //       'ROUND(COALESCE( CAST(SUM(user.ratingsSum) AS DECIMAL) /NULLIF(SUM(user.ratingsCount), 0), 0),2)',
  //       'avgRating',
  //     )
  //     .groupBy('user.id')
  //     .getRawMany<EntityPartial<User>>();
  // }

  async setRatings(data: SecretAuthDto): Promise<any> {
    if (data.appSecret !== this.appConfigService.secret) {
      throw new UnauthorizedException('Invalid request');
    }
    const process = await this.schedulerService.create(
      new SchedularProcess(
        SchedularProcessType.SET_AVG_RATINGS,
        'Updating Average Ratings for Companies, Trainings, Products, Experiences and Users',
      ),
    );
    console.log('Updating Ratings - Process No:', process.processNumber);
    // get all ratings in parallel promise.all
    const [
      companyRatings,
      // trainingRatings,
      // productRatings,
      // experienceRatings,
      // userRatings,
    ] = await Promise.all([
      this.getCompanyRatings(),
      // this.getTrainingRatings(),
      // this.getProductRatings(),
      // this.getExperienceRatings(),
      // this.getUserRatings(),
    ]);

    // update all ratings in parallel promise.all
    try {
      const [
        companyResult,
        // trainingResult,
        // productResult,
        // experienceResult,
        // userResult,
      ] = await Promise.all([
        this.companyRepository.repo.save(companyRatings),
        // this.trainingRepository.save(trainingRatings),
        // this.productRepository.save(productRatings),
        // this.experienceRepository.save(experienceRatings),
        // this.userRepository.save(userRatings),
      ]);
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.COMPLETED,
      });
    } catch (e) {
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.FAILED,
        error: e.message,
        errorDetails: e.stack,
      });
    }

    return 'Updated Successfully';
  }

  async findAll(
    filter: BaseFilterDto<Company>,
  ): Promise<PaginatedResponse<ViewCompanyDto>> {
    filter.where.isApproved = true;
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];
    const builder = this.companyRepository.advanceFilterBuilder(filter);

    builder
      .leftJoinAndSelect('al.userRoleCompanies', 'userRoleCompany')
      .leftJoinAndSelect(
        'userRoleCompany.role',
        'role',
        'role.name=:roleName',
        { roleName: Role.VENDOR },
      )
      .leftJoinAndSelect('userRoleCompany.user', 'user');

    const totalCount = await builder.getCount();
    const companys = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.companyMapper.mapArrayAsync(
        companys,
        Company,
        ViewCompanyDto,
      ),
    };
  }

  async searchCompanies(keyword: string, user: AuthPayload): Promise<any> {
    let filterCondition: FindManyOptions<Company> = {
      select: { id: true, slug: true, name: true, displayName: true },
    };
    if (!keyword) {
      filterCondition.take = PAGINATION.LIMIT_TEN;
      filterCondition.where = { isActive: true, isApproved: true };
    } else {
      filterCondition.where = [
        {
          name: ILike(`%${keyword}%`),
          isActive: true,
          isApproved: true,
        },
        {
          displayName: ILike(`%${keyword}%`),
          isActive: true,
          isApproved: true,
        },
      ];
    }
    const companies = (
      await this.companyRepository.findAll(filterCondition)
    ).sort((a, b) => a.displayName.localeCompare(b.displayName));

    return companies.map((company) => ({
      value: user?.active_role === Role.ADMIN ? company.id : company.slug,
      label: company.displayName,
    }));
  }

  async selectCompanies(
    filter: SelectionFilterDto,
  ): Promise<ValueLabelPair<Company>[]> {
    const companies = await this.companyRepository.findAll({
      select: { id: true, displayName: true, slug: true },
      where: { slug: In(filter.select) },
    });

    return generateValueLabelArray<Company>(
      companies,
      (comp) => comp.slug,
      (comp) => comp.displayName,
    );
  }

  async update(
    companyId: string,
    updatedDto: CreateCompanyDto,
    updatedByUserId: string,
    userRole?: string,
  ): Promise<ViewCompanyDto> {
    const [company, identityVerification] = await Promise.all([
      this.companyRepository.findOneById(companyId),
      this.companyVerificationRepository.findOne({
        where: { companyId, verificationType: KycType.PAN },
      }),
    ]);

    // Prevent Updation of verified fields
    if (
      (company.isIdentityVerified || company.isAddressVerified) &&
      containsKeys(updatedDto, ['name', 'displayName']) &&
      userRole === Role.VENDOR
    ) {
      throw new BadRequestException(
        'Legal Name and Display Name cannot be updated',
      );
    }

    if (containsKeys(updatedDto, ['email'])) {
      const duplicateCompany = await this.companyRepository.repo.exist({
        where: {
          email: updatedDto.email,
        },
      });
      if (duplicateCompany) {
        throw new BadRequestException('Company with same email already exists');
      }
    }

    if (containsKeys(updatedDto, ['displayName'])) {
      const duplicateCompany = await this.companyRepository.repo.exist({
        where: {
          displayName: ILike(updatedDto.displayName),
          isApproved: true,
        },
      });
      if (duplicateCompany) {
        throw new BadRequestException(
          'Company with same Display Name already exists',
        );
      }
    }

    //check if signature is present
    if (
      userRole === Role.VENDOR &&
      !company.signatureBasePath &&
      !updatedDto.signature
    ) {
      throw new BadRequestException(MESSAGE.SIGNATURE_REQUIRED);
    }

    //TODO: check existing email in case company is approved
    // Should we do it in mapper ??
    if (updatedDto.name || updatedDto.countryCode || updatedDto.contactNumber) {
      // TODO: should we continue if Not Found ??
      const ucr = await this.userRoleCompanyRepository.findOne({
        where: { companyId, role: { name: Role.VENDOR } },
        relations: { company: true },
        select: { id: true, userId: true, company: { organizationType: true } },
      });
      if (ucr?.company?.organizationType === OrganizationType.INDIVIDUAL) {
        const updates: DeepPartial<User> = {};
        const contact: DeepPartial<ContactDto> = {};
        if (updatedDto.contactNumber) {
          updates.contactNumber = updatedDto.contactNumber;
          contact.contactNumber = updatedDto.contactNumber;
        }
        if (updatedDto.countryCode) {
          updates.countryCode = updatedDto.countryCode;
          contact.countryCode = updatedDto.countryCode;
        }
        if (updatedDto.name) {
          contact.name = updatedDto.name;
          const words = updatedDto.name.split(' ');
          const firstName = words[0];
          const lastName = words.length > 1 ? words.slice(1).join(' ') : null;
          updates.firstName = firstName;
          updates.lastName = lastName;
        }
        await this.userRepository.update(
          { id: ucr.userId },
          { ...updates, updatedById: updatedByUserId },
        );
        await this.companyContactRepository.update(
          { companyId, isAdmin: true },
          { ...contact, updatedById: updatedByUserId },
        );
      }
    }

    const updates: DeepPartial<Company> = {
      ...updatedDto,
      updatedById: updatedByUserId,
      id: companyId,
    };

    if (updatedDto.contactNumber && !updatedDto.isPhoneVerified) {
      // Check if new contact number is verified for this company
      const isVerified = await this.companyVerificationRepository.findOne({
        where: {
          companyId: companyId,
          verificationType: KycType.PHONE,
          idNumber: '91' + updatedDto.contactNumber,
          verificationStatus: VerificationStatus.APPROVED,
        },
      });

      updates.isPhoneVerified = !!isVerified;
    }

    if (updatedDto.addresses?.length > 0) {
      const companyAddresses = updatedDto.addresses.map((address) => {
        const companyAddress = this.companyMapper.map(
          address,
          AddressDto,
          CompanyAddress,
        );
        return companyAddress;
      });
      updates.addresses =
        await this.companyAddressRepository.createMultipleWithAudit(
          companyAddresses,
          updatedByUserId,
        );
    }

    if (updatedDto.displayName) {
      updates.slug = slugify(updatedDto.displayName, { lower: true });
    }

    if (updatedDto.signature) {
      updates.signatureBasePath = updatedDto.signature.basePath;
      updates.signatureFileName = updatedDto.signature.fileName;
    }

    await this.companyRepository.saveWithAudit(updates, updatedByUserId);
    return this.companyMapper.mapAsync(updates, Company, ViewCompanyDto);
  }

  async remove(id: string, removedByUserId: string): Promise<DeleteResponse> {
    const company = await this.companyRepository.findOne({
      where: {
        id,
      },
    });

    if (!company) {
      throw new BadRequestException('Company not found');
    }

    const deletedCompany = await this.companyRepository.softRemoveWithAudit(
      company,
      removedByUserId,
    );

    return { deletedId: deletedCompany.id };
  }

  async delete(id: string) {
    const company = await this.companyRepository.findOne({
      where: {
        id,
      },
      relations: { userRoleCompanies: { user: true }, contacts: true },
    });

    if (!company) {
      throw new BadRequestException('Company not found');
    }
    await Promise.all([
      // this.userRoleCompanyRepository.repo.remove(company.userRoleCompanies),
      // this.companyContactRepository.repo.remove(company.contacts),
      // this.companyAddressRepository.repo.remove(company.addresses),
      this.companyRepository.update(company.id, {
        email: `${company.email}_deleted_${getNow().valueOf()}`,
      }),
    ]);

    const deletedCompany = await this.companyRepository.softRemove(company);
  }

  async find(idOrSlug: string): Promise<ViewCompanyDto> {
    // const company = await this.companyRepository
    //   .advanceFilterBuilder({
    //     where: getfilterCondition(idOrSlug),
    //     relations: {
    //       addresses: true,
    //       vendorRequest: ['id', 'status'] as ClassProperty<VendorRequest>,
    //     },
    //   })
    //   .getOne();

    const company = await this.companyRepository.findOne({
      where: getfilterCondition(idOrSlug),
      select: {
        vendorRequest: { id: true, status: true },
        userRoleCompanies: {
          id: true,
          role: { name: true },
          user: { id: true, firstName: true, lastName: true },
        },
      },
      relations: {
        addresses: true,
        vendorRequest: true,
        userRoleCompanies: { role: true, user: true },
      },
    });

    if (!company) {
      throw new BadRequestException('Company not found');
    }

    return this.companyMapper.mapAsync(company, Company, ViewCompanyDto);
  }

  async updateCompanyStatus(
    companyId: string,
    record: CompanyStatusDto,
    updatedByUser: AuthPayload,
  ): Promise<CompanyStatusDto> {
    if (!record.hasExistingBookingsCheck && !record.isActive) {
      const today: string = moment(getToday()).format('YYYY-MM-DD');
      record.bookingsCount = await this.bookingRepository.repo
        .createQueryBuilder('bookings')
        .where({
          companyId,
        })
        .andWhere(`bookings.status IN(:...statuses)`, {
          statuses: [BookingStatusType.CONFIRMED, BookingStatusType.STARTED],
        })
        .leftJoin(
          'bookings.experienceSchedule',
          'experienceSchedule',
          `experienceSchedule.bookingId = bookings.id AND experienceSchedule.startDate >= (CAST(:today AS DATE))`,
          { today },
        )
        .leftJoin(
          'bookings.trainingSchedule',
          'trainingSchedule',
          `trainingSchedule.bookingId = bookings.id AND trainingSchedule.startDate >= (CAST(:today AS DATE))`,
          { today },
        )
        .getCount();
      if (record.bookingsCount > 0) {
        return record;
      }
    }
    if (!record.isActive) {
      const [experiences, trainings] = await Promise.all([
        this.experienceRepository.findAll({
          where: {
            companyId: companyId,
            status: In([ListingStatus.APPROVED, ListingStatus.PUBLISHED]),
          },
          select: { id: true, status: true },
        }),
        this.trainingRepository.findAll({
          where: {
            companyId: companyId,
            status: In([ListingStatus.APPROVED, ListingStatus.PUBLISHED]),
          },
          select: { id: true, status: true },
        }),
      ]);
      experiences.forEach((e) => {
        const status =
          e.status === ListingStatus.APPROVED
            ? ListingStatus.DRAFT
            : ListingStatus.UNLISTED;
        this.experienceService.updateExperienceStatus(
          e.id,
          updatedByUser,
          status,
          'Company Deactivated',
        );
      });
      trainings.forEach((t) => {
        const status =
          t.status === ListingStatus.APPROVED
            ? ListingStatus.DRAFT
            : ListingStatus.UNLISTED;
        this.trainingService.updateTrainingStatus(
          t.id,
          updatedByUser,
          status,
          'Company Deactivated',
        );
      });
    }
    const updatedCompany = await this.companyRepository.update(companyId, {
      isActive: record.isActive,
      updatedById: updatedByUser.id,
    });
    return record;
  }

  async getProfile(idOrSlug: string): Promise<CompanyProfileDto> {
    const companyProfile = await this.companyRepository.findOne({
      where: getfilterCondition(idOrSlug),
      select: {
        id: true,
        slug: true,
        displayName: true,
        name: true,
        email: true,
        description: true,
        website: true,
        businessIndustry: true,
        countryCode: true,
        contactNumber: true,
        isAddressVerified: true,
        isIdentityVerified: true,
        avgRating: true,
        logo: {
          publicUrl: true,
        },
        contacts: {
          id: true,
          name: true,
          email: true,
          countryCode: true,
          contactNumber: true,
          isAdmin: true,
        },
        addresses: {
          id: true,
          name: true,
          streetAddress: true,
          city: true,
          state: true,
          country: true,
          postalCode: true,
          isVerified: true,
        },
      },
      relations: {
        contacts: true,
        addresses: true,
      },
    });

    const mappedCompanyProfile = await this.companyMapper.mapAsync(
      companyProfile,
      Company,
      CompanyProfileDto,
    );

    return mappedCompanyProfile;
  }

  async getDashboardData(
    companyId: string,
    role: Role,
  ): Promise<CompanyDashboardDto> {
    let filterCondition: { companyId?: string } = {};
    let usersCountPromise: Promise<number | null> = null;
    let companiesCountPromise: Promise<number | null> = null;
    if (companyId) {
      filterCondition = {
        companyId: companyId,
      };
    }

    // Get number of bookings
    const bookingsCountPromise = this.bookingRepository.repo.count({
      where: {
        ...filterCondition,
        status: Not(In([BookingStatusType.PENDING, BookingStatusType.FAILED])),
      },
    });

    // Get Total Booking Amount
    const totalBookingAmountPromise = this.bookingRepository.repo.sum('total', {
      ...filterCondition,
      status: Not(In([BookingStatusType.PENDING, BookingStatusType.FAILED])),
    });

    // Get number of experiences published
    const experiencesCountPromise = this.experienceRepository.repo.count({
      where: {
        ...filterCondition,
        status: In([ListingStatus.PUBLISHED]),
      },
    });

    // Get number of trainings published
    const trainingsCountPromise = this.trainingRepository.repo.count({
      where: {
        ...filterCondition,
        status: In([ListingStatus.PUBLISHED]),
      },
    });

    // Get issues and disputes
    const issuesCountPromise = this.bookingRepository.repo.count({
      where: {
        ...filterCondition,
        refundRequest: {
          status: In([
            RefundRequestStatus.ISSUE_RAISED,
            RefundRequestStatus.DISPUTE_RAISED,
          ]),
        },
      },
      relations: { refundRequest: true },
    });

    // If Role is Admin, get number of companies,users
    if (role === Role.ADMIN) {
      // Get number of users
      usersCountPromise = this.userRepository.repo.count({
        where: { id: Not(In([ADMIN_ID])) },
      });

      // Get number of companies
      companiesCountPromise = this.companyRepository.repo.count({
        where: { isApproved: true },
      });
    } else {
      usersCountPromise = Promise.resolve(null);
      companiesCountPromise = Promise.resolve(null);
    }

    // Do all the above in parallel Promise.all
    const [
      bookingsCount,
      totalBookingAmount,
      experiencesCount,
      trainingsCount,
      issuesCount,
      usersCount,
      companiesCount,
    ] = await Promise.all([
      bookingsCountPromise,
      totalBookingAmountPromise,
      experiencesCountPromise,
      trainingsCountPromise,
      issuesCountPromise,
      usersCountPromise,
      companiesCountPromise,
    ]);

    const dashboardValues = {
      bookingsCount,
      totalBookingAmount,
      experiencesCount,
      trainingsCount,
      issuesCount,
      usersCount,
      companiesCount,
    };

    const dashboard = Object.keys(dashboardValues)
      .filter((key) => dashboardValues[key] !== null)
      .map((key) => {
        return {
          label: CompanyDashboardLabels[key],
          value: dashboardValues[key],
        };
      });

    return {
      dashboard: dashboard,
    };
  }

  async getAddresses(id: string): Promise<AddressDto[]> {
    const addresses = await this.companyAddressRepository.findAll({
      where: { companyId: id },
    });
    return this.companyMapper.mapArrayAsync(
      addresses,
      CompanyAddress,
      AddressDto,
    );
  }

  async getAddress(addressid: string): Promise<AddressDto> {
    const address = await this.companyAddressRepository.findOneByIdOrThrowError(
      addressid,
    );
    return this.companyMapper.mapAsync(address, CompanyAddress, AddressDto);
  }

  async createAddress(data: AddressDto, user: AuthPayload) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const address = await this.companyMapper.mapAsync(
      data,
      AddressDto,
      CompanyAddress,
    );
    address.companyId = user.active_companyId;
    const createdAddress = await this.companyAddressRepository.saveWithAudit(
      address,
      user.id,
    );
    return this.companyMapper.mapAsync(
      createdAddress,
      CompanyAddress,
      AddressDto,
    );
  }

  async updateAddress(data: AddressDto, addressId: string, user: AuthPayload) {
    const existingAddress =
      await this.companyAddressRepository.findOneByIdOrThrowError(addressId);
    if (
      (user.active_role === Role.VENDOR &&
        user.active_companyId !== existingAddress.companyId) ||
      existingAddress.isVerified
    ) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const address = await this.companyMapper.mapAsync(
      data,
      AddressDto,
      CompanyAddress,
    );
    address.updatedById = user.id;
    await this.companyAddressRepository.update({ id: addressId }, address);
    return data;
  }

  async removeAddress(id: string, user: AuthPayload): Promise<DeleteResponse> {
    const address = await this.companyAddressRepository.findOneByIdOrThrowError(
      id,
    );

    if (
      (user.active_role === Role.VENDOR &&
        user.active_companyId !== address.companyId) ||
      address.isVerified
    ) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const deletedAddress =
      await this.companyAddressRepository.softRemoveWithAudit(address, user.id);

    return { deletedId: deletedAddress.id };
  }

  async upsertVerifiedAddress(
    data: AddressDto,
    companyId: string,
    userId: string,
  ) {
    const oldAddress = await this.companyAddressRepository.findOne({
      where: {
        companyId: companyId,
        isVerified: true,
      },
    });
    const address = await this.companyMapper.mapAsync(
      data,
      AddressDto,
      CompanyAddress,
    );
    address.companyId = companyId;

    if (!oldAddress) {
      address.createdById = userId;

      const createdAddress = await this.companyAddressRepository
        .getRepository()
        .insert(address);

      return;
    }

    address.updatedById = userId;

    const updatedAddress = await this.companyAddressRepository.update(
      { companyId: companyId, isVerified: true },
      { ...address },
    );
  }

  async getContacts(id: string): Promise<ContactDto[]> {
    const contacts = await this.companyContactRepository.findAll({
      where: { companyId: id },
    });
    return this.companyMapper.mapArrayAsync(
      contacts,
      CompanyContact,
      ContactDto,
    );
  }

  async getContact(contactId: string): Promise<ContactDto> {
    const contact = await this.companyContactRepository.findOneByIdOrThrowError(
      contactId,
    );
    return this.companyMapper.mapAsync(contact, CompanyContact, ContactDto);
  }

  async createContact(
    data: ContactDto,
    user: AuthPayload,
    companyId: string = null,
  ) {
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    const contact = await this.companyMapper.mapAsync(
      data,
      ContactDto,
      CompanyContact,
    );
    contact.companyId = companyId ?? user.active_companyId;
    const createdContact = await this.companyContactRepository.saveWithAudit(
      contact,
      user.id,
    );
    return this.companyMapper.mapAsync(
      createdContact,
      CompanyContact,
      ContactDto,
    );
  }

  async updateContact(data: ContactDto, contactId: string, user: AuthPayload) {
    const existingContact =
      await this.companyContactRepository.findOneByIdOrThrowError(contactId);
    if (!existingContact) {
      throw new BadRequestException(MESSAGE.NO_DATA);
    }
    if (
      user.active_role === Role.VENDOR &&
      user.active_companyId !== existingContact.companyId
    ) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    if (existingContact.isAdmin) {
      throw new ForbiddenException(`Admin's contact cannot be updated`);
    }
    const contact = await this.companyMapper.mapAsync(
      data,
      ContactDto,
      CompanyContact,
    );
    contact.updatedById = user.id;
    await this.companyContactRepository.update({ id: contactId }, contact);
    return data;
  }

  async removeContact(id: string, user: AuthPayload): Promise<DeleteResponse> {
    const contact = await this.companyContactRepository.findOneByIdOrThrowError(
      id,
    );

    if (!contact) {
      throw new BadRequestException('Contact not found');
    }
    if (
      user.active_role === Role.VENDOR &&
      user.active_companyId !== contact.companyId
    ) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    if (contact.isAdmin) {
      throw new ForbiddenException(`Admin's contact cannot be deleted`);
    }

    const deletedContact =
      await this.companyContactRepository.softRemoveWithAudit(contact, user.id);

    return { deletedId: deletedContact.id };
  }

  async getBankAccounts(companyId: string): Promise<BankAccountDto[]> {
    const bankAccounts = await this.companyBankAccountRepository.findAll({
      where: { companyId: companyId },
    });
    return this.companyMapper.mapArrayAsync(
      bankAccounts,
      CompanyBankAccount,
      BankAccountDto,
    );
  }

  async getBankAccount(
    bankAccountId: string,
    user: AuthPayload,
  ): Promise<BankAccountDto> {
    const bankAccount =
      await this.companyBankAccountRepository.findOneOrThrowError({
        where: { id: bankAccountId, companyId: user.active_companyId },
      });
    return this.companyMapper.mapAsync(
      bankAccount,
      CompanyBankAccount,
      BankAccountDto,
    );
  }

  //TODO: add insertOrUpdate instead of save
  async createBankAccount(data: BankAccountDto, user: AuthPayload) {
    // Check Validations

    // Check if the bank account is verified
    const verification = await this.bankVerificationRepository.findOne({
      where: {
        companyId: user.active_companyId,
        accountNumber: data.accountNumber,
        ifscCode: data.ifscCode,
        verificationStatus: VerificationStatus.APPROVED,
      },
    });
    if (!verification) {
      throw new BadRequestException(
        'Bank Account not verified. Please Verify first.',
      );
    }

    const existingBankAccountCount =
      await this.companyBankAccountRepository.repo.count({
        where: { companyId: user.active_companyId },
      });
    if (existingBankAccountCount >= SCHEMA_VALIDATIONS.BANK_ACCOUNT.MAX_COUNT) {
      throw new BadRequestException(
        `Maximum ${SCHEMA_VALIDATIONS.BANK_ACCOUNT.MAX_COUNT} bank accounts are allowed`,
      );
    }
    if (!isCompanyApproved(user)) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const bankAccount = await this.companyMapper.mapAsync(
      data,
      BankAccountDto,
      CompanyBankAccount,
    );
    bankAccount.companyId = user.active_companyId;

    if (bankAccount.isPrimary) {
      // Set other bank accounts for the same company with isPrimary set to true to false
      await this.companyBankAccountRepository.update(
        { companyId: bankAccount.companyId, isPrimary: true },
        { isPrimary: false },
      );
    }

    const bankAccountExists = await this.companyBankAccountRepository.findOne({
      where: {
        accountNumber: bankAccount.accountNumber,
        companyId: user.active_companyId,
      },
    });
    if (bankAccountExists) {
      throw new BadRequestException('Bank Account already exists');
    }

    const createdBankAccount =
      await this.companyBankAccountRepository.saveWithAudit(
        bankAccount,
        user.id,
      );

    return this.companyMapper.mapAsync(
      createdBankAccount,
      CompanyBankAccount,
      BankAccountDto,
    );
  }

  async updateBankAccount(
    data: BankAccountDto,
    bankAccountId: string,
    user: AuthPayload,
  ) {
    const existingBankAccount =
      await this.companyBankAccountRepository.findOneByIdOrThrowError(
        bankAccountId,
      );
    if (!existingBankAccount) {
      throw new BadRequestException(MESSAGE.NO_DATA);
    }
    if (
      user.active_role === Role.VENDOR &&
      user.active_companyId !== existingBankAccount.companyId
    ) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const bankAccount = await this.companyMapper.mapAsync(
      data,
      BankAccountDto,
      CompanyBankAccount,
    );
    bankAccount.updatedById = user.id;

    if (bankAccount.isPrimary) {
      // Set other bank accounts for the same company with isPrimary set to true to false
      await this.companyBankAccountRepository.update(
        { companyId: existingBankAccount.companyId, isPrimary: true },
        { isPrimary: false },
      );
    }

    if (data.accountNumber) {
      // Check if the bank account is verified
      const verification = await this.bankVerificationRepository.findOne({
        where: {
          companyId: user.active_companyId,
          accountNumber: data.accountNumber,
          ifscCode: data.ifscCode ?? existingBankAccount.ifscCode,
          verificationStatus: VerificationStatus.APPROVED,
        },
      });
      if (!verification) {
        throw new BadRequestException(
          'Bank Account not verified. Please Verify first.',
        );
      }

      const bankAccountExists = await this.companyBankAccountRepository.findOne(
        {
          where: {
            accountNumber: data.accountNumber,
            companyId: user.active_companyId,
          },
        },
      );
      if (bankAccountExists) {
        throw new BadRequestException('Bank Account already exists');
      }
    }

    await this.companyBankAccountRepository.update(
      { id: bankAccountId },
      bankAccount,
    );
    return data;
  }

  async removeBankAccount(
    id: string,
    user: AuthPayload,
  ): Promise<DeleteResponse> {
    const bankAccount =
      await this.companyBankAccountRepository.findOneByIdOrThrowError(id);

    if (!bankAccount) {
      throw new BadRequestException('Bank Account not found');
    }
    if (
      user.active_role === Role.VENDOR &&
      user.active_companyId !== bankAccount.companyId
    ) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }

    const deletedBankAccount =
      await this.companyBankAccountRepository.softRemoveWithAudit(
        bankAccount,
        user.id,
      );

    return { deletedId: deletedBankAccount.id };
  }
}
