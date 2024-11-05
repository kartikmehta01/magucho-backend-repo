import {
  BadRequestException,
  HttpStatus,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { KycServiceInterface } from './interfaces/kyc.service.interfaces';
import { ValidateIdentityDto } from './dto/validate-identity.dto';
import { KYC } from './constants';
import {
  KycType,
  KycStep,
  KycVerificationType,
  VerificationStatus,
  getAllAddressProofType,
  getAllIdentityProofType,
  KycTypeInterface,
  gstListItem,
  KycAssetType,
  getUserKycProofType,
} from 'src/common/types/kyc.type';
import { AxiosResponse } from 'axios';
import { CompanyAddressServiceInterface } from '../company/interfaces/company-address.service.interface';
import { AddressDto } from 'src/common/dtos/address.dto';
import { Mapper } from '@automapper/core';
import { InjectMapper } from '@automapper/nestjs';
import { CompanyService } from '../company/company.service';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { UserService } from '../user/users.service';
import { UserInfoDto } from '../user/dto/user-info.dto';
// import { PanComprehensiveResponseDto } from './dto/pan-comprehensive-response.dto';
import { ViewCompanyDto } from '../company/dto/view-company.dto';
import { GstDetailsResponseDto } from './dto/gst-detail.dto';
import {
  CinCompanyDetailsResponseDto,
  SplitAddress,
} from './dto/cin-company-details-response.dto';
import { boolean } from 'joi';
import { CreateCompanyDto } from '../company/dto/create-company.dto';
import { CompanyVerificationRepository } from 'src/repositories/company-verification.repository';
import { CompanyVerification } from '../company/entities/company-verification.entity';
import { OrganizationType } from 'src/common/types/organization.type';
import { UserVerificationRepository } from 'src/repositories/user-verification.repository';
import { BankVerification, UserVerification } from '../entities';
import { UpdateUserDto } from '../user/dto/update-user.dto';
import { ListItem } from 'src/common/types/common.type';
import {
  CompanyValidationListDto,
  UserValidationListDto,
} from './dto/validation-list.dto';
import * as otpGenerator from 'otp-generator';
import { TextlocalServiceInterface } from '../textlocal/interfaces/textlocal.service.interfaces';
import {
  CompanyVerificationDto,
  UserVerificationDto,
  VerificationItemDto,
} from './dto/verification.dto';
import {
  maskIdNumber,
  removeSpecialCharacters,
} from 'src/common/helpers/string.helper';
import { EncryptionService } from './encryption.service';
import { MESSAGE } from 'src/common/constants';
import { EmailHelper } from 'src/mails/email.helper';
import { Not } from 'typeorm';
import { SignzyAppService } from '../signzy-app/signzy-app.service';
import { AadharSubmitOtpResponseDto } from '../signzy-app/dto/aadhar-submit-otp-response.dto';
import { SignzyTechService } from '../signzy-tech/signzy-tech.service';
import { PanDetailsDto } from '../signzy-tech/dto/pan-details.dto';
import { BankVerificationDto } from './dto/bank-verification.dto';
import { BankVerificationRepository } from 'src/repositories/bank-verification.repository';
import {
  AccountActiveStatus,
  BankVerificationResponse,
} from '../signzy-app/dto/bank-verification-response.dto';
import { PhoneVerificationDto } from './dto/phone-verification.dto';
import { PhoneVerificationRepository } from 'src/repositories/phone-verification.repository';
import { PhoneVerification } from './entities/phone-verification.entity';
import { AadharGenerateOtpResponseDto } from '../signzy-app/dto/aadhar-generate-otp-response.dto';
import { AppConfigService } from 'src/config/app/config.service';
import { MAIL_CONFIG } from 'src/config/app/application.config';
import { CompanyRepository } from 'src/repositories';

@Injectable()
export class KycService implements KycServiceInterface {
  constructor(
    private readonly signzyAppService: SignzyAppService,
    private readonly signzyTechService: SignzyTechService,
    @Inject('CompanyAddressServiceInterface')
    private readonly companyAddressService: CompanyAddressServiceInterface,
    @Inject('CompanyServiceInterface')
    private readonly companyService: CompanyService,
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    private readonly encryptionService: EncryptionService,
    private readonly companyVerificationRepository: CompanyVerificationRepository,
    private readonly userVerificationRepository: UserVerificationRepository,
    public readonly companyRepository: CompanyRepository,
    @InjectMapper() private readonly kycMapper: Mapper,
    @Inject('TextlocalServiceInterface')
    private readonly textlocalService: TextlocalServiceInterface,
    private readonly bankVerificationRepository: BankVerificationRepository,
    private readonly phoneVerificationRepository: PhoneVerificationRepository,
    private readonly appConfigService: AppConfigService,
  ) {}

  //TODO:make it generic for all status
  async getApprovedVerificationList(
    companyId: string,
  ): Promise<VerificationItemDto[]> {
    const verificationList = await this.companyVerificationRepository.findAll({
      where: {
        companyId: companyId,
        verificationStatus: VerificationStatus.APPROVED,
        verificationType: Not(KycType.PHONE),
      },
      select: { verificationType: true, idNumber: true },
    });

    return await this.kycMapper.mapArrayAsync(
      verificationList,
      CompanyVerification,
      VerificationItemDto,
    );
  }

  async getApprovedUserVerificationList(
    userId: string,
  ): Promise<VerificationItemDto[]> {
    const verificationList = await this.userVerificationRepository.findAll({
      where: {
        userId: userId,
        verificationStatus: VerificationStatus.APPROVED,
        verificationType: Not(KycType.PHONE),
      },
      select: { verificationType: true, idNumber: true },
    });

    return await this.kycMapper.mapArrayAsync(
      verificationList,
      UserVerification,
      VerificationItemDto,
    );
  }

  async getValidationList(
    companyId: string,
  ): Promise<CompanyValidationListDto> {
    if (!companyId) {
      throw new BadRequestException('Please provide Company Id');
    }
    // const company = await this.companyService.find(companyId);
    const company = await this.companyRepository.findOne({
      select: {
        id: true,
        organizationType: true,
        isAddressVerified: true,
        isIdentityVerified: true,
      },
      where: {
        id: companyId,
      },
    });

    let itemsToVerifyAddress: ReadonlyArray<KycTypeInterface> = [];
    let itemsToVerifyIdentity: ReadonlyArray<KycTypeInterface> = [];
    const approvedVerificationList: VerificationItemDto[] =
      await this.getApprovedVerificationList(companyId);

    if (!company.isAddressVerified) {
      itemsToVerifyAddress = getAllAddressProofType(company.organizationType);
    }

    if (!company.isIdentityVerified) {
      itemsToVerifyIdentity = getAllIdentityProofType(company.organizationType);
    }
    return {
      isIdentityVerified: company.isIdentityVerified,
      isAddressVerified: company.isAddressVerified,
      itemsToVerifyAddress,
      itemsToVerifyIdentity,
      approvedVerificationList,
    };
  }

  async getUserValidationList(userId: string): Promise<UserValidationListDto> {
    const user = await this.userService.findUser(userId);

    let itemsToVerifyUser: ListItem<KycType>[] = [];
    const approvedVerificationList: VerificationItemDto[] =
      await this.getApprovedUserVerificationList(userId);

    if (!user.isAddressVerified) {
      itemsToVerifyUser = getUserKycProofType();
    }

    if (!user.isIdentityVerified) {
      itemsToVerifyUser = getUserKycProofType();
    }

    return {
      isKycVerified: user.isIdentityVerified && user.isAddressVerified,
      itemsToVerifyUser,
      approvedVerificationList,
    };
  }

  async validate(
    data: ValidateIdentityDto,
    user: AuthPayload,
    asset: KycAssetType,
  ): Promise<any> {
    switch (data.kycType) {
      case KycType.AADHAAR: {
        if (asset === KycAssetType.USER)
          return await this.validateUserWithAdharCard(data, user);
        return await this.validateWithAdharCard(data, user);
      }
      case KycType.PAN: {
        return await this.validateWithPanCard(data, user);
      }
      case KycType.GST: {
        return await this.validateWithGST(data, user);
      }
      case KycType.CIN: {
        return await this.validateWithCin(data, user);
      }
      case KycType.PHONE: {
        if (asset === KycAssetType.USER)
          return await this.validateUserPhone(
            data,
            user,
            user.id,
            user.active_companyId,
          );
        return await this.validatePhone(
          data,
          user,
          user.id,
          user.active_companyId,
        );
      }
    }
  }

  private async maxAttemptReached(
    kycStep: KycStep,
    kycType: KycType,
    vendorEmail: string,
  ) {
    // Send Email
    await EmailHelper.getInstance().sendKycMaxAttemptMail(
      'MAX_ATTEMPTS',
      kycStep,
      kycType,
      vendorEmail,
    );
    throw new BadRequestException(
      `Too many attempts! Contact support at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
    );
  }

  private async validateWithAdharCard(
    validateIdentityDto: ValidateIdentityDto,
    user: AuthPayload,
  ) {
    const userId = user.id;
    const companyId = user.active_companyId;
    const company = await this.companyRepository.findOne({
      select: {
        organizationType: true,
        id: true,
      },
      where: {
        id: companyId,
      },
      relations: {
        verifications: true,
      },
    });

    if (company.organizationType === OrganizationType.COMPANY_PARTNERSHIP)
      throw new BadRequestException('You Cannot Verify Through Aadhar');

    const companyVerification = company.verifications.find(
      (ver) => ver.verificationType === KycType.AADHAAR,
    );

    // Step -1
    if (validateIdentityDto.kycStep == KycStep.GENERATE_OTP) {
      if (companyVerification?.count >= KYC.MAX_ATTEMPTS) {
        await this.maxAttemptReached(
          validateIdentityDto.kycStep,
          validateIdentityDto.kycType,
          user.email,
        );
      }
      let response: AadharGenerateOtpResponseDto;
      let message: string;
      let isValidAadhaar: boolean = true;
      try {
        response = await this.signzyAppService.generateAadharOtp(
          validateIdentityDto.idNumber,
        );
      } catch (error) {
        console.log('Generate Aadhar Otp Error', error);
        message =
          error.response?.data?.message ??
          error.response?.data?.error?.message ??
          error.message;
        isValidAadhaar = false;
      }
      const metadata = isValidAadhaar
        ? await this.encryptionService.encryptMetadata(response, [
            ['otpSentStatus', false],
            ['isValidAadhaar', false],
          ])
        : { error: message };
      if (!companyVerification) {
        // Create company Verification Data
        await this.createNewVerification(
          companyId,
          validateIdentityDto.idNumber,
          KycType.AADHAAR,
          KycStep.GENERATE_OTP,
          isValidAadhaar
            ? VerificationStatus.PENDING
            : VerificationStatus.REJECTED,
          metadata,
          true,
        );

        return response;
      } else {
        await this.companyVerificationRepository.update(
          { companyId: companyId, verificationType: KycType.AADHAAR },
          {
            count: companyVerification.count + 1,
            verificationStatus: isValidAadhaar
              ? VerificationStatus.PENDING
              : VerificationStatus.REJECTED,
            metaData: metadata,
          },
        );
      }
      if (!isValidAadhaar) throw new BadRequestException(message);
      return { ...response, message: MESSAGE.OTP_SEND };
    }

    // Step -2
    console.log('submit Aadhar OTP started');
    let message: string;
    let isAadhaarOtpVerified: boolean = true;
    if (!companyVerification)
      throw new BadRequestException('Generate OTP first');
    if (companyVerification.verificationStep === KycStep.GENERATE_OTP)
      companyVerification.count = 0;
    if (companyVerification?.count >= KYC.MAX_ATTEMPTS) {
      await this.maxAttemptReached(
        validateIdentityDto.kycStep,
        validateIdentityDto.kycType,
        user.email,
      );
    }
    if (
      companyVerification.verificationStatus === VerificationStatus.APPROVED
    ) {
      throw new BadRequestException('Already Verified and Approved');
    }
    let aadharDetailsResponse;
    let userDetails;
    try {
      [aadharDetailsResponse, userDetails] = await Promise.all([
        this.signzyAppService.submitAadharOtp(
          validateIdentityDto.clientId,
          validateIdentityDto.otp,
        ),
        this.userService.getUserInfo<UserInfoDto>(userId),
      ]);
    } catch (error) {
      message =
        error.response?.data?.error?.status === 409
          ? 'Invalid or Expired OTP'
          : error.response?.data?.message ??
            error.response?.data?.error?.message ??
            error.message;
      isAadhaarOtpVerified = false;
    }

    let result;
    if (isAadhaarOtpVerified) {
      result = await this.signzyAppService.validate(
        userDetails,
        aadharDetailsResponse,
        [['fullname', 'full_name']],
      );
      if (!result?.isValidated) {
        result.unmatched = ['Full Name'];
      }
    }

    if (!result?.isValidated) {
      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.AADHAAR },
        {
          count: companyVerification.count + 1,
          verificationStatus: VerificationStatus.REJECTED,
          verificationStep: KycStep.VALIDATE,
        },
      );
      if (!isAadhaarOtpVerified) throw new BadRequestException(message);
      return result;
    }

    // After Verified
    const metadata = await this.encryptionService.encryptMetadata(
      aadharDetailsResponse,
      [['aadhaar_number', true]],
    );

    await this.companyVerificationRepository.update(
      { companyId: companyId, verificationType: KycType.AADHAAR },
      {
        count: companyVerification.count + 1,
        verificationStatus: VerificationStatus.APPROVED,
        verificationStep: KycStep.VALIDATE,
        metaData: metadata,
      },
    );

    // Also update user verification and user status
    const userVerification = await this.userVerificationRepository.findOne({
      where: { userId: userId, verificationType: KycType.AADHAAR },
    });
    if (!userVerification) {
      // Create user Verification Data
      await this.createNewUserVerification(
        userId,
        companyVerification.idNumber,
        KycType.AADHAAR,
        KycStep.VALIDATE,
        VerificationStatus.APPROVED,
        metadata,
      );
    } else {
      await this.userVerificationRepository.update(
        { userId: userId, verificationType: KycType.AADHAAR },
        {
          count: userVerification.count + 1,
          verificationStatus: VerificationStatus.APPROVED,
          verificationStep: KycStep.VALIDATE,
          metaData: metadata,
        },
      );
    }

    validateIdentityDto.companyId = companyId;
    validateIdentityDto.userId = userId;

    //update flags
    let data: Record<string, any> = {};
    data['address'] = await this.verifyAndUpdateCompanyIdentityStatus(
      validateIdentityDto,
      aadharDetailsResponse,
      null,
      true,
    );

    await this.verifyAndUpdateUserIdentityStatus(
      validateIdentityDto,
      aadharDetailsResponse,
      true,
      true,
    );

    // Send Email
    await EmailHelper.getInstance().sendKycSuccessMail(
      'SUCCESSFULL_KYC',
      false,
      validateIdentityDto.kycType,
      'Address',
      user.email,
    );

    return {
      ...result,
      data,
      validates: [KycVerificationType.ADDRESS],
      kycType: validateIdentityDto.kycType,
      idNumber: maskIdNumber(companyVerification.idNumber),
    };
  }

  private async validateWithPanCard(
    validateIdentityDto: ValidateIdentityDto,
    user: AuthPayload,
  ) {
    const companyId = user.active_companyId;
    // Step-1
    console.log('Pannumber verification started');

    const verification = await this.companyVerificationRepository.findOne({
      where: { companyId: companyId, verificationType: KycType.PAN },
    });

    if (verification?.count >= KYC.MAX_ATTEMPTS) {
      await this.maxAttemptReached(
        validateIdentityDto.kycStep,
        validateIdentityDto.kycType,
        user.email,
      );
    }
    if (verification?.verificationStatus === VerificationStatus.APPROVED) {
      throw new BadRequestException('Already Verified and Approved');
    }

    let result, panDetails: PanDetailsDto, company, userDetails;
    company = await this.companyService.find(companyId);

    if (
      company.organizationType === OrganizationType.COMPANY_PARTNERSHIP &&
      validateIdentityDto.idNumber[3].toLowerCase() === 'p'
    ) {
      throw new BadRequestException(
        'Invalid Pan Type. Please provide Company Pan Number. You cannot verify through Individual Pan Number.',
      );
    } else if (validateIdentityDto.idNumber[3].toLowerCase() === 'p') {
      [panDetails, userDetails] = await Promise.all([
        this.signzyAppService.panDetails(validateIdentityDto.idNumber),
        this.userService.getUserInfo<UserInfoDto>(user.id),
      ]);

      result = this.signzyAppService.validate(userDetails, panDetails, [
        ['fullname', 'name'],
      ]);
      if (!result.isValidated) {
        result.unmatched = ['Full Name'];
      }
    } else {
      panDetails = await this.signzyAppService.panDetails(
        validateIdentityDto.idNumber,
      );

      result = this.signzyAppService.validate(company, panDetails, [
        ['name', 'name'],
        // ['contactNumber', 'phone_number'],
      ]);
      if (!result.isValidated) {
        result.unmatched = ['Company Name'];
      }
    }

    if (!result.isValidated) {
      if (!verification) {
        // Create company Verification Data
        await this.createNewVerification(
          companyId,
          validateIdentityDto.idNumber,
          KycType.PAN,
          KycStep.VALIDATE,
          VerificationStatus.REJECTED,
        );
        await this.companyRepository.update(
          { id: companyId },
          { kycStatus: VerificationStatus.REJECTED },
        );
        return result;
      }

      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.PAN },
        { count: verification.count + 1 },
      );
      return result;
    }

    // After Verified
    // const gstByPan = await this.surepassService.gstByPan(
    //   validateIdentityDto.idNumber,
    // );
    // if (gstByPan.gstin_list.length > 0) panDetails.hasGst = true;

    const metadata = await this.encryptionService.encryptMetadata(panDetails, [
      ['lastUpdatedOn', false],
      ['number', true],
    ]);

    if (!verification) {
      // Create company Verification Data
      await this.createNewVerification(
        companyId,
        validateIdentityDto.idNumber,
        KycType.PAN,
        KycStep.VALIDATE,
        VerificationStatus.APPROVED,
        metadata,
      );
    } else {
      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.PAN },
        {
          count: verification.count + 1,
          verificationStatus: VerificationStatus.APPROVED,
          metaData: metadata,
        },
      );
    }

    validateIdentityDto.companyId = companyId;
    validateIdentityDto.userId = user.id;

    //update flags
    await this.verifyAndUpdateCompanyIdentityStatus(
      validateIdentityDto,
      panDetails,
      true,
    );

    // Send Success Mail
    await EmailHelper.getInstance().sendKycSuccessMail(
      'SUCCESSFULL_KYC',
      false,
      validateIdentityDto.kycType,
      'Identity',
      user.email,
    );
    return {
      ...result,
      validates: [KycVerificationType.IDENTITY],
      kycType: validateIdentityDto.kycType,
      idNumber: maskIdNumber(validateIdentityDto.idNumber),
    };
  }

  private async validateWithGST(
    validateIdentityDto: ValidateIdentityDto,
    user: AuthPayload,
  ) {
    const companyId = user.active_companyId;
    const company = await this.companyRepository.findOne({
      select: {
        organizationType: true,
        id: true,
        name: true,
      },
      where: {
        id: companyId,
      },
      relations: {
        verifications: true,
      },
    });

    if (company.organizationType === OrganizationType.INDIVIDUAL)
      throw new BadRequestException('You Cannot Verify Through Gst');

    const verification = company.verifications.find(
      (ver) => ver.verificationType === KycType.GST,
    );

    // Step-1
    console.log('GST Verifictaion started');

    if (verification?.count >= KYC.MAX_ATTEMPTS) {
      await this.maxAttemptReached(
        validateIdentityDto.kycStep,
        validateIdentityDto.kycType,
        user.email,
      );
    }
    if (
      verification &&
      verification.verificationStatus === VerificationStatus.APPROVED
    ) {
      throw new BadRequestException('Already Verified and Approved');
    }

    const gstDetails = await this.signzyAppService.gstDetails(
      validateIdentityDto.idNumber,
    );

    console.log('gstDetails', gstDetails);

    const tradeNameMatch = this.signzyAppService.validate(
      company,
      gstDetails.gstnDetailed,
      [['name', 'tradeNameOfBusiness']],
    );
    const legalNameMatch = this.signzyAppService.validate(
      company,
      gstDetails.gstnDetailed,
      [['name', 'legalNameOfBusiness']],
    );
    const result = tradeNameMatch.isValidated ? tradeNameMatch : legalNameMatch;

    if (!result.isValidated) {
      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.GST },
        {
          count: (verification?.count ?? 0) + 1,
          verificationStatus: VerificationStatus.REJECTED,
          verificationStep: KycStep.VALIDATE,
        },
      );
      result.unmatched = ['Company Name'];
      return result;
    }

    // After Verified
    const metadata = await this.encryptionService.encryptMetadata(
      gstDetails.gstnDetailed,
      [
        ['gstinStatus', false],
        ['constitutionOfBusiness', false],
      ],
    );

    if (!verification) {
      // Create company Verification Data
      await this.createNewVerification(
        companyId,
        validateIdentityDto.idNumber,
        KycType.GST,
        KycStep.VALIDATE,
        VerificationStatus.APPROVED,
        metadata,
      );
    } else {
      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.GST },
        {
          count: verification.count + 1,
          verificationStatus: VerificationStatus.APPROVED,
          metaData: metadata,
        },
      );
    }

    validateIdentityDto.companyId = companyId;
    validateIdentityDto.userId = user.id;

    var data: Record<string, any> = {};
    //update flags
    data['address'] = await this.verifyAndUpdateCompanyIdentityStatus(
      validateIdentityDto,
      gstDetails,
      null,
      true,
    );

    try {
      await EmailHelper.getInstance().sendKycSuccessMail(
        'SUCCESSFULL_KYC',
        false,
        validateIdentityDto.kycType,
        'Address',
        user.email,
      );
    } catch (e) {
      console.log('mail not sent', e);
    }

    return {
      ...result,
      data,
      validates: [KycVerificationType.ADDRESS],
      KycType: validateIdentityDto.kycType,
      idNumber: maskIdNumber(validateIdentityDto.idNumber),
    };
  }

  private async validateWithCin(
    validateIdentityDto: ValidateIdentityDto,
    user: AuthPayload,
  ) {
    const companyId = user.active_companyId;
    const company = await this.companyRepository.findOne({
      select: {
        organizationType: true,
        id: true,
        name: true,
      },
      where: {
        id: companyId,
      },
      relations: {
        verifications: true,
      },
    });

    console.log(company);

    if (company.organizationType === OrganizationType.INDIVIDUAL)
      throw new BadRequestException('You Cannot Verify Through Cin');

    const verification = company.verifications.find(
      (ver) => ver.verificationType === KycType.CIN,
    );

    // Step-1
    console.log('CIN verification started');

    if (verification?.count >= KYC.MAX_ATTEMPTS) {
      await this.maxAttemptReached(
        validateIdentityDto.kycStep,
        validateIdentityDto.kycType,
        user.email,
      );
    }
    if (verification?.verificationStatus === VerificationStatus.APPROVED) {
      throw new BadRequestException('Already Verified and Approved');
    }

    const cinDetails = await this.signzyTechService.cinCompanyDetails(
      validateIdentityDto.idNumber,
    );

    console.log('cinDetails', cinDetails);

    var result = this.signzyTechService.validate(company, cinDetails, [
      ['name', 'companyName'],
    ]);

    if (!result.isValidated) {
      if (!verification) {
        // Create company Verification Data
        await this.createNewVerification(
          companyId,
          validateIdentityDto.idNumber,
          KycType.CIN,
          KycStep.VALIDATE,
          VerificationStatus.REJECTED,
        );
        return result;
      }

      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.CIN },
        { count: verification.count + 1 },
      );
      return result;
    }

    const metadata = await this.encryptionService.encryptMetadata(cinDetails, [
      ['splitAddress', true],
      ['companyType', false],
      ['cin', true],
    ]);
    // After Verified
    if (!verification) {
      // Create company Verification Data
      await this.createNewVerification(
        companyId,
        validateIdentityDto.idNumber,
        KycType.CIN,
        KycStep.VALIDATE,
        VerificationStatus.APPROVED,
        metadata,
      );
    } else {
      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.CIN },
        {
          count: verification.count + 1,
          verificationStatus: VerificationStatus.APPROVED,
          metaData: metadata,
        },
      );
    }

    validateIdentityDto.companyId = companyId;
    validateIdentityDto.userId = user.id;
    var data: Record<string, any> = {};
    //update flags
    data['address'] = await this.verifyAndUpdateCompanyIdentityStatus(
      validateIdentityDto,
      cinDetails,
      null,
      true,
    );

    try {
      EmailHelper.getInstance().sendKycSuccessMail(
        'SUCCESSFULL_KYC',
        false,
        validateIdentityDto.kycType,
        'Address',
        user.email,
      );
    } catch (e) {
      console.log('mail not sent', e);
    }

    return {
      ...result,
      data,
      validates: [KycVerificationType.ADDRESS],
      kycType: validateIdentityDto.kycType,
      idNumber: maskIdNumber(validateIdentityDto.idNumber),
    };
  }

  private async validatePhone(
    validateIdentityDto: ValidateIdentityDto,
    user: AuthPayload,
    userId: string,
    companyId: string,
  ) {
    let companyVerification = await this.companyVerificationRepository.findOne({
      where: { companyId: companyId, verificationType: KycType.PHONE },
    });

    // Step -1
    if (validateIdentityDto.kycStep == KycStep.GENERATE_OTP) {
      //TODO: To be finalized
      const indianPhone = `91${validateIdentityDto.idNumber}`;
      if (companyVerification?.count >= KYC.MAX_ATTEMPTS) {
        await this.maxAttemptReached(
          validateIdentityDto.kycStep,
          validateIdentityDto.kycType,
          user.email,
        );
      }

      const response = this.generateOtpAndTimestamp();

      const textlocalResponse = await this.sendOtp(indianPhone, response.otp);

      if (textlocalResponse.status != 'success') {
        throw new InternalServerErrorException('Failed to send OTP.');
      }
      const metadata = await this.encryptionService.encryptMetadata(response, [
        ['otp', false],
        ['timestamp', false],
      ]);
      if (!companyVerification) {
        // Create company Verification Data
        companyVerification = await this.createNewVerification(
          companyId,
          indianPhone,
          KycType.PHONE,
          KycStep.GENERATE_OTP,
          VerificationStatus.PENDING,
          metadata,
        );
      }

      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.PHONE },
        {
          count: (companyVerification?.count ?? 0) + 1,
          metaData: metadata,
          verificationStep: KycStep.GENERATE_OTP,
          verificationStatus: VerificationStatus.PENDING,
          idNumber: indianPhone,
        },
      );
      return `${MESSAGE.OTP_SEND}`; //${this.appConfigService.env === 'production' ? '' : ' ' + response.otp}
    }

    // Step -2
    console.log('submit phone otp started');

    if (!companyVerification)
      throw new BadRequestException('Generate OTP first');
    if (companyVerification.verificationStep === KycStep.GENERATE_OTP)
      companyVerification.count = 0;
    if (companyVerification?.count >= KYC.MAX_ATTEMPTS) {
      await this.maxAttemptReached(
        validateIdentityDto.kycStep,
        validateIdentityDto.kycType,
        user.email,
      );
    }

    const isValidated = this.validateOtp(
      validateIdentityDto.otp,
      companyVerification.metaData,
    );

    if (!isValidated) {
      await this.companyVerificationRepository.update(
        { companyId: companyId, verificationType: KycType.PHONE },
        {
          count: companyVerification.count + 1,
          verificationStatus: VerificationStatus.FAILED,
          verificationStep: KycStep.VALIDATE,
        },
      );
      throw new BadRequestException(MESSAGE.INVALID_OTP);
    }

    // After Verified
    await this.companyVerificationRepository.update(
      { companyId: companyId, verificationType: KycType.PHONE },
      {
        count: companyVerification.count + 1,
        verificationStatus: VerificationStatus.APPROVED,
        verificationStep: KycStep.VALIDATE,
      },
    );

    validateIdentityDto.companyId = companyId;
    validateIdentityDto.userId = userId;
    //TODO: Fix country code constant
    validateIdentityDto.idNumber = `+${companyVerification.idNumber}`;

    //update flags
    await this.verifyAndUpdateCompanyIdentityStatus(
      validateIdentityDto,
      null,
      null,
      null,
      true,
    );

    // Send Email
    await EmailHelper.getInstance().sendKycSuccessMail(
      'SUCCESSFULL_KYC',
      false,
      validateIdentityDto.kycType,
      'Contact Number',
      user.email,
    );

    return {
      isValidated,
      kycType: validateIdentityDto.kycType,
      idNumber: validateIdentityDto.idNumber,
    };
  }

  private async validateUserWithAdharCard(
    validateIdentityDto: ValidateIdentityDto,
    user: AuthPayload,
  ) {
    const userId = user.id;
    const companyId = user.active_companyId;
    const userVerification = await this.userVerificationRepository.findOne({
      where: { userId: userId, verificationType: KycType.AADHAAR },
    });
    const updates = new UpdateUserDto();
    // Step -1
    if (validateIdentityDto.kycStep == KycStep.GENERATE_OTP) {
      if (userVerification?.count >= KYC.MAX_ATTEMPTS) {
        await this.maxAttemptReached(
          validateIdentityDto.kycStep,
          validateIdentityDto.kycType,
          user.email,
        );
      }
      updates.kycStatus = VerificationStatus.PENDING;
      let response: AadharGenerateOtpResponseDto;
      let message: string;
      let isValidAadhaar: boolean = true;

      try {
        response = await this.signzyAppService.generateAadharOtp(
          validateIdentityDto.idNumber,
        );
      } catch (error) {
        console.log('Generate Aadhar Otp Error', error);
        message =
          error.response?.data?.message ??
          error.response?.data?.error?.message ??
          error.message;
        isValidAadhaar = false;
      }

      if (!userVerification) {
        const metadata = isValidAadhaar
          ? await this.encryptionService.encryptMetadata(response, [
              ['otpSentStatus', false],
              ['isValidAadhaar', false],
            ])
          : { error: message };

        // Create user Verification Data
        await this.createNewUserVerification(
          userId,
          validateIdentityDto.idNumber,
          KycType.AADHAAR,
          KycStep.GENERATE_OTP,
          isValidAadhaar
            ? VerificationStatus.PENDING
            : VerificationStatus.REJECTED,
          metadata,
          true,
        );
      } else {
        await this.userVerificationRepository.update(
          { userId: userId, verificationType: KycType.AADHAAR },
          {
            count: userVerification.count + 1,
            verificationStatus: isValidAadhaar
              ? VerificationStatus.PENDING
              : VerificationStatus.REJECTED,
          },
        );
      }

      await this.userService.update({ id: userId }, updates, userId);
      if (!isValidAadhaar) throw new BadRequestException(message);

      return { ...response, message: MESSAGE.OTP_SEND };
    }

    // Step -2
    console.log('submit Aadhar otp started');
    let message: string;
    let isAadhaarOtpVerified: boolean = true;
    if (!userVerification) throw new BadRequestException('Generate OTP first');
    if (userVerification.verificationStep === KycStep.GENERATE_OTP)
      userVerification.count = 0;
    if (userVerification?.count >= KYC.MAX_ATTEMPTS) {
      await this.maxAttemptReached(
        validateIdentityDto.kycStep,
        validateIdentityDto.kycType,
        user.email,
      );
    }
    if (userVerification.verificationStatus === VerificationStatus.APPROVED) {
      throw new BadRequestException('Already Verified and Approved');
    }
    let aadharDetailsResponse;
    let userDetails;
    let metadata;
    try {
      [aadharDetailsResponse, userDetails] = await Promise.all([
        this.signzyAppService.submitAadharOtp(
          validateIdentityDto.clientId,
          validateIdentityDto.otp,
        ),
        this.userService.getUserInfo<UserInfoDto>(userId),
      ]);
    } catch (error) {
      message =
        error.response?.data?.message ??
        error.response?.data?.error?.message ??
        error.message;
      isAadhaarOtpVerified = false;
    }

    let result;
    if (isAadhaarOtpVerified) {
      result = await this.signzyAppService.validate(
        userDetails,
        aadharDetailsResponse,
        [['fullname', 'full_name']],
      );
    }

    if (!result?.isValidated) {
      await this.userVerificationRepository.update(
        { userId: userId, verificationType: KycType.AADHAAR },
        {
          count: userVerification.count + 1,
          verificationStatus: VerificationStatus.REJECTED,
          verificationStep: KycStep.VALIDATE,
        },
      );

      updates.kycStatus = VerificationStatus.REJECTED;
      await this.userService.update({ id: userId }, updates, userId);
      if (!isAadhaarOtpVerified) throw new BadRequestException(message);

      result.unmatched = ['Full Name'];
      return { ...result, message: MESSAGE.VERIFICATION_FAILED };
    } else {
      // After Verified
      metadata = await this.encryptionService.encryptMetadata(
        aadharDetailsResponse,
        [['aadhaar_number', true]],
      );
      await this.userVerificationRepository.update(
        { userId: userId, verificationType: KycType.AADHAAR },
        {
          count: userVerification.count + 1,
          verificationStatus: VerificationStatus.APPROVED,
          verificationStep: KycStep.VALIDATE,
          metaData: metadata,
        },
      );
    }

    validateIdentityDto.companyId = companyId;
    validateIdentityDto.userId = userId;

    //update flags
    let data: Record<string, any> = {};
    data['address'] = await this.verifyAndUpdateUserIdentityStatus(
      validateIdentityDto,
      aadharDetailsResponse,
      true,
      true,
    );

    // Send Email
    await EmailHelper.getInstance().sendKycSuccessMail(
      'SUCCESSFULL_KYC',
      false,
      validateIdentityDto.kycType,
      'Address',
      user.email,
    );

    return {
      ...result,
      data,
      validates: [KycVerificationType.ADDRESS],
      kycType: validateIdentityDto.kycType,
      idNumber: maskIdNumber(userVerification.idNumber),
    };
  }

  private async validateUserPhone(
    validateIdentityDto: ValidateIdentityDto,
    user: AuthPayload,
    userId: string,
    companyId: string,
  ) {
    let userVerification = await this.userVerificationRepository.findOne({
      where: { userId: userId, verificationType: KycType.PHONE },
    });

    // Step -1
    if (validateIdentityDto.kycStep == KycStep.GENERATE_OTP) {
      //TODO: To be finalized
      const indianPhone = `91${validateIdentityDto.idNumber}`;
      if (userVerification?.count >= KYC.MAX_ATTEMPTS) {
        await this.maxAttemptReached(
          validateIdentityDto.kycStep,
          validateIdentityDto.kycType,
          user.email,
        );
      }
      const response = this.generateOtpAndTimestamp();

      const textlocalResponse = await this.sendOtp(indianPhone, response.otp);

      const metadata = await this.encryptionService.encryptMetadata(response, [
        ['otp', false],
        ['timestamp', false],
      ]);
      if (!userVerification) {
        // Create user Verification Data
        userVerification = await this.createNewUserVerification(
          userId,
          indianPhone,
          KycType.PHONE,
          KycStep.GENERATE_OTP,
          VerificationStatus.PENDING,
          metadata,
        );
      }

      const updateResult = await this.userVerificationRepository.update(
        {
          userId: userId,
          verificationType: KycType.PHONE,
        },
        {
          idNumber: indianPhone,
          count: (userVerification?.count ?? 0) + 1,
          metaData: metadata,
          verificationStep: KycStep.GENERATE_OTP,
          verificationStatus: VerificationStatus.PENDING,
        },
      );
      return `${MESSAGE.OTP_SEND}`; //${this.appConfigService.env === 'production' ? '' : ' ' + response.otp}`;
    }

    // Step -2
    console.log('submit phone otp started');

    if (!userVerification) throw new BadRequestException('Generate OTP first');
    if (userVerification.verificationStep === KycStep.GENERATE_OTP)
      userVerification.count = 0;
    if (userVerification?.count >= KYC.MAX_ATTEMPTS) {
      await this.maxAttemptReached(
        validateIdentityDto.kycStep,
        validateIdentityDto.kycType,
        user.email,
      );
    }

    const isValidated = this.validateOtp(
      validateIdentityDto.otp,
      userVerification.metaData,
    );

    if (!isValidated) {
      await this.userVerificationRepository.update(
        { userId: userId, verificationType: KycType.PHONE },
        {
          count: userVerification.count + 1,
          verificationStatus: VerificationStatus.FAILED,
          verificationStep: KycStep.VALIDATE,
        },
      );
      throw new BadRequestException(MESSAGE.INVALID_OTP);
    }

    // After Verified
    await this.userVerificationRepository.update(
      { userId: userId, verificationType: KycType.PHONE },
      {
        count: userVerification.count + 1,
        verificationStatus: VerificationStatus.APPROVED,
        verificationStep: KycStep.VALIDATE,
      },
    );

    validateIdentityDto.companyId = companyId;
    validateIdentityDto.userId = userId;
    //TODO: Fix country code constant
    validateIdentityDto.idNumber = `+${userVerification.idNumber}`;

    //update flags
    await this.verifyAndUpdateUserIdentityStatus(
      validateIdentityDto,
      null,
      null,
      null,
      true,
    );

    // Send Email
    await EmailHelper.getInstance().sendKycSuccessMail(
      'SUCCESSFULL_KYC',
      false,
      validateIdentityDto.kycType,
      'Contact Number',
      user.email,
    );

    return {
      isValidated,
      kycType: validateIdentityDto.kycType,
      idNumber: validateIdentityDto.idNumber,
    };
  }

  private async verifyAndUpdateCompanyIdentityStatus(
    validateIdentityDto: ValidateIdentityDto,
    data: any,
    isIdentityVerified?: boolean,
    isAddressVerified?: boolean,
    isPhoneVerified?: boolean,
  ) {
    const updates = new CreateCompanyDto();
    let addressDto: AddressDto;

    // TODO: This function should do only one task.
    //       Logic of adding address should be moved out from here.

    if (isAddressVerified) {
      //map data to AddressDto
      addressDto = await this.mapSurepassData(validateIdentityDto, data);
      console.log('address after map', addressDto);
      addressDto.isVerified = true;
      // addressDto.addressOwnerId = validateIdentityDto.companyId;

      //Add company address
      updates.addresses = [addressDto];
      if (validateIdentityDto.kycType === KycType.GST) {
        updates.gstNumber = validateIdentityDto.idNumber;
      }

      updates.isAddressVerified = true;
      updates.kycStatus = VerificationStatus.APPROVED;
    }

    //Update company validate flag
    // TODO: use updateCompanyValidateFlags function later
    if (isIdentityVerified) {
      updates.isIdentityVerified = true;
      updates.kycStatus = VerificationStatus.PENDING;
      if (validateIdentityDto.kycType === KycType.PAN) {
        updates.panNumber = validateIdentityDto.idNumber;
      }
    }
    if (isPhoneVerified) {
      updates.countryCode = validateIdentityDto.idNumber.slice(0, 3);
      updates.contactNumber = validateIdentityDto.idNumber.slice(3);
      updates.isPhoneVerified = true;
    }
    await this.companyService.update(
      validateIdentityDto.companyId,
      updates,
      validateIdentityDto.userId,
    );
    return addressDto;
  }

  private async mapSurepassData(
    validateIdentityDto: ValidateIdentityDto,
    data: any,
  ) {
    switch (validateIdentityDto.kycType) {
      case KycType.AADHAAR: {
        return await this.kycMapper.mapAsync(
          data,
          AadharSubmitOtpResponseDto,
          AddressDto,
        );
      }
      case KycType.GST: {
        const gstData: GstDetailsResponseDto = data;
        const address = gstData.gstnDetailed.principalPlaceAddress.splitAddress;
        return await this.kycMapper.mapAsync(
          { ...address, name: 'GST Verified Address' },
          SplitAddress,
          AddressDto,
        );
      }
      case KycType.CIN: {
        const cinData: CinCompanyDetailsResponseDto = data;
        const address = cinData.splitAddress;
        return await this.kycMapper.mapAsync(
          { ...address, name: 'CIN Verified Address' },
          SplitAddress,
          AddressDto,
        );
      }
      // case KycType.PAN: {
      //   return await this.validateWithPanCard(data);
      // }
      // case KycType.GST: {
      //   return await this.validateWithGST(data);
      // }
      // case KycType.CIN: {
      //   return await this.validateWithGST(data);
      // }
    }
  }

  private async updateCompanyValidateFlags(
    companyId: string,
    updates: CreateCompanyDto,
    updatedByUserId: string,
    isIdentityVerified?: boolean,
    isAddressVerified?: boolean,
  ) {
    if (isIdentityVerified) {
      updates.isIdentityVerified = true;
    }
    if (isAddressVerified) {
      updates.isAddressVerified = true;
    }
    await this.companyService.update(companyId, updates, updatedByUserId);
  }

  private async createNewVerification(
    companyId: string,
    idNumber: string,
    type: KycType,
    step: KycStep,
    status: VerificationStatus,
    metadata?: any,
    isMasked: boolean = false,
  ) {
    // Create company Verification Data
    const verificationData = new CompanyVerification();
    verificationData.companyId = companyId;
    verificationData.idNumber = isMasked ? maskIdNumber(idNumber) : idNumber;
    verificationData.verificationType = type;
    verificationData.verificationStep = step;
    verificationData.verificationStatus = status;
    verificationData.count = 1;
    verificationData.metaData = metadata;

    return await this.companyVerificationRepository.save(verificationData);
  }

  private async createNewUserVerification(
    userId: string,
    idNumber: string,
    type: KycType,
    step: KycStep,
    status: VerificationStatus,
    metadata: any,
    isMasked: boolean = false,
  ) {
    // Create user Verification Data
    const verificationData = new UserVerification();
    verificationData.userId = userId;
    verificationData.idNumber = isMasked ? maskIdNumber(idNumber) : idNumber;
    verificationData.verificationType = type;
    verificationData.verificationStep = step;
    verificationData.verificationStatus = status;
    verificationData.count = 1;
    verificationData.metaData = metadata;

    return await this.userVerificationRepository.save(verificationData);
  }

  private async createNewPhoneVerification(
    idNumber: string,
    step: KycStep,
    status: VerificationStatus,
    metadata: any,
  ) {
    // Create user Verification Data
    const verificationData = new PhoneVerification();
    verificationData.countryCode = '+91';
    verificationData.contactNumber = idNumber;
    verificationData.verificationStep = step;
    verificationData.verificationStatus = status;
    verificationData.count = 1;
    verificationData.metaData = metadata;

    await this.phoneVerificationRepository
      .getRepository()
      .insert(verificationData);
  }

  private async verifyAndUpdateUserIdentityStatus(
    validateIdentityDto: ValidateIdentityDto,
    data: any,
    isIdentityVerified?: boolean,
    isAddressVerified?: boolean,
    isPhoneVerified?: boolean,
  ) {
    const updates = new UpdateUserDto();
    let addressDto: AddressDto;

    if (isAddressVerified) {
      //map data to AddressDto
      addressDto = await this.mapSurepassData(validateIdentityDto, data);
      console.log('address after map', addressDto);
      addressDto.isVerified = true;
      // addressDto.addressOwnerId = validateIdentityDto.companyId;

      //Add user address
      updates.addresses = [addressDto];
      updates.isAddressVerified = true;
    }

    //Update user validate flag
    if (isIdentityVerified) {
      updates.isIdentityVerified = true;
    }
    if (isPhoneVerified) {
      updates.countryCode = validateIdentityDto.idNumber.slice(0, 3);
      updates.contactNumber = validateIdentityDto.idNumber.slice(3);
      updates.isPhoneVerified = true;
    }
    await this.userService.update(
      { id: validateIdentityDto.userId },
      updates,
      validateIdentityDto.userId,
    );
    return addressDto;
  }

  private generateOtpAndTimestamp(expirationMinutes: number = 5): {
    otp: string;
    timestamp: number;
  } {
    const otp = otpGenerator.generate(4, {
      digits: true,
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });
    const timestamp = Date.now() + expirationMinutes * 60 * 1000; // Expiration time in milliseconds
    return { otp, timestamp };
  }

  private validateOtp(userInput: string, metaData: any): boolean {
    if (
      metaData === null ||
      Date.now() > metaData.timestamp ||
      metaData.otp !== userInput
    ) {
      // OTP has expired or does not match
      return false;
    }
    //OTP is valid
    return true;
  }

  private async sendOtp(to: string, otp: string) {
    return await this.textlocalService.sendOtp(to, otp);
  }

  async findVerificationByCompany(
    companyId: string,
  ): Promise<PaginatedResponse<CompanyVerificationDto>> {
    const verifications = await this.companyVerificationRepository.findAll({
      where: {
        companyId: companyId,
      },
    });
    // return verifications;

    const mappedVerifications = await this.kycMapper.mapArrayAsync(
      verifications,
      CompanyVerification,
      CompanyVerificationDto,
    );

    const totalCount = mappedVerifications.length;
    return {
      totalCount,
      rows: mappedVerifications,
    };
  }

  async resetVerificationCount(verificationId: string): Promise<any> {
    const verification = await this.companyVerificationRepository.findOne({
      where: { id: verificationId },
      select: { companyId: true, verificationType: true },
    });
    if (!verification) {
      throw new BadRequestException('Verification Not Found');
    }

    await this.companyVerificationRepository.update(
      { id: verificationId },
      {
        count: 0,
      },
    );

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      verification.companyId,
    );

    await EmailHelper.getInstance().sendKycResetCountMail(
      'RESET_COUNT',
      verification.verificationType,
      vendorEmail,
    );

    return { count: 0 };
  }

  async resetUserVerificationCount(verificationId: string): Promise<any> {
    const verification = await this.userVerificationRepository.findOne({
      where: { id: verificationId },
      select: {
        id: true,
        userId: true,
        verificationType: true,
        user: { id: true, email: true },
      },
      relations: { user: true },
    });
    if (!verification) {
      throw new BadRequestException('Verification Not Found');
    }

    await this.userVerificationRepository.update(
      { id: verificationId },
      {
        count: 0,
      },
    );

    await EmailHelper.getInstance().sendKycResetCountMail(
      'RESET_COUNT',
      verification.verificationType,
      verification.user.email,
    );

    return { count: 0 };
  }

  async updateCompanyVerification(
    data: CompanyVerificationDto,
    companyId: string,
    adminId: string,
  ): Promise<CompanyVerificationDto> {
    const record = await this.kycMapper.mapAsync(
      data,
      CompanyVerificationDto,
      CompanyVerification,
    );

    let isAddressBeingVerified = data.kycType !== KycType.PAN ? true : false;

    record.companyId = companyId;
    record.verificationStatus = VerificationStatus.APPROVED;
    record.isAdminOverride = true;

    // After Verified
    await this.companyVerificationRepository.repo.upsert(record, [
      'companyId',
      'verificationType',
    ]);

    //Add company address
    if (isAddressBeingVerified && data.address) {
      data.address.isVerified = true;
      await this.companyService.upsertVerifiedAddress(
        data.address,
        companyId,
        adminId,
      );
    }

    //Update company validate flag
    const updates = new CreateCompanyDto();
    if (data.kycType === KycType.PAN) {
      updates.panNumber = data.idNumber;
      updates.kycStatus = VerificationStatus.PENDING;
    } else if (data.kycType === KycType.GST) {
      updates.gstNumber = data.idNumber;
      updates.kycStatus = VerificationStatus.APPROVED;
    }
    await this.updateCompanyValidateFlags(
      companyId,
      updates,
      adminId,
      !isAddressBeingVerified, // Should we check which kycType is this
      isAddressBeingVerified, // Or always verify both because admin has verified
    );

    // Send email to vendor
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      companyId,
    );

    await EmailHelper.getInstance().sendKycSuccessMail(
      'SUCCESSFULL_KYC',
      true,
      data.kycType,
      isAddressBeingVerified ? 'Address' : 'Identity',
      vendorEmail,
    );

    return data;
  }

  async findVerificationDetails(id: string): Promise<CompanyVerificationDto> {
    const verification = await this.companyVerificationRepository.findOne({
      where: {
        id: id,
      },
    });

    if (!verification) {
      throw new BadRequestException('Verification not found');
    }

    const decryptedIdNumber = await this.decryptVerificationMetadata(
      verification.verificationType,
      verification.metaData,
    );

    verification.idNumber = decryptedIdNumber;

    const mappedVerification = await this.kycMapper.mapAsync(
      verification,
      CompanyVerification,
      CompanyVerificationDto,
    );

    return mappedVerification;
  }

  private async decryptVerificationMetadata(kycType: KycType, metadata: any) {
    switch (kycType) {
      case KycType.AADHAAR: {
        const decryptedMetadata: any =
          await this.encryptionService.decryptMetadata(metadata, [
            ['aadhaar_number', true],
          ]);
        return decryptedMetadata.aadhaar_number;
      }
      case KycType.PAN: {
        const decryptedMetadata: any =
          await this.encryptionService.decryptMetadata(metadata, [
            ['aadhaar_linked', false],
            ['dob_verified', false],
            ['hasGst', false],
            ['pan_number', true],
          ]);
        return decryptedMetadata.pan_number;
      }
      case KycType.GST: {
        const decryptedMetadata: any =
          await this.encryptionService.decryptMetadata(metadata, [
            ['gstin_status', false],
            ['pan_number', true],
            ['gstin', true],
          ]);
        return decryptedMetadata.gstin;
      }
      case KycType.CIN: {
        const decryptedMetadata: any =
          await this.encryptionService.decryptMetadata(metadata, [
            ['registration_number', true],
            ['company_status', false],
            ['cin', true],
          ]);
        return decryptedMetadata.cin;
      }
    }
  }

  async findVerificationByUser(
    userId: string,
  ): Promise<PaginatedResponse<UserVerificationDto>> {
    const verifications = await this.userVerificationRepository.findAll({
      where: {
        userId: userId,
      },
    });
    // return verifications;

    const mappedVerifications = await this.kycMapper.mapArrayAsync(
      verifications,
      UserVerification,
      UserVerificationDto,
    );

    const totalCount = mappedVerifications.length;
    return {
      totalCount,
      rows: mappedVerifications,
    };
  }

  async findUserVerificationDetails(id: string): Promise<UserVerificationDto> {
    const verification = await this.userVerificationRepository.findOne({
      where: {
        id: id,
      },
    });

    if (!verification) {
      throw new BadRequestException('Verification not found');
    }

    const decryptedIdNumber = await this.decryptVerificationMetadata(
      verification.verificationType,
      verification.metaData,
    );

    verification.idNumber = decryptedIdNumber;

    const mappedVerification = await this.kycMapper.mapAsync(
      verification,
      UserVerification,
      UserVerificationDto,
    );

    return mappedVerification;
  }

  async verifyBankAccount(data: BankVerificationDto, user: AuthPayload) {
    let verification = await this.bankVerificationRepository.findOne({
      where: {
        companyId: user.active_companyId,
        accountNumber: data.accountNumber,
        ifscCode: data.ifscCode,
      },
    });

    if (verification) {
      if (verification.verificationStatus === VerificationStatus.APPROVED) {
        return {
          verified: true,
          verificationId: verification.id,
          message: 'Bank Account is already Verified',
          accountHolderName: verification.accountHolderName,
        };
      }
      if (verification.count >= KYC.MAX_ATTEMPTS) {
        await this.maxAttemptReached(
          KycStep.VALIDATE,
          KycType.BANK,
          user.email,
        );
      }
    } else {
      verification = new BankVerification(
        user.active_companyId,
        data.accountNumber,
        data.ifscCode,
        data.accountHolderName,
      );
    }

    const result = await this.signzyAppService.verifyBankAccount(
      data.accountNumber,
      data.ifscCode,
      data.accountHolderName,
    );

    if (result.active === AccountActiveStatus.NO) {
      verification.verificationStatus = VerificationStatus.REJECTED;
      verification.count = verification.count + 1;
    } else {
      verification.accountHolderName =
        result.bankTransfer?.beneName ?? data.accountHolderName;
      verification.ifscCode = result.bankTransfer?.beneIFSC ?? data.ifscCode;
      verification.verificationStatus = VerificationStatus.APPROVED;
      verification.accountNumber = data.accountNumber;
      verification.count = 0;
    }

    await this.bankVerificationRepository.saveWithAudit(verification, user.id);

    return {
      verified: result.active === AccountActiveStatus.YES,
      verificationId: verification.id,
      message: result.reason,
      accountHolderName: verification.accountHolderName,
    };
  }

  async verifyPhone(phoneVerificationDto: PhoneVerificationDto) {
    const phoneVerification = await this.phoneVerificationRepository.findOne({
      where: {
        contactNumber: phoneVerificationDto.idNumber,
      },
    });

    // Step -1
    if (phoneVerificationDto.kycStep === KycStep.GENERATE_OTP) {
      //TODO: To be finalized
      const indianPhone = `91${phoneVerificationDto.idNumber}`;
      if (phoneVerification?.count >= KYC.MAX_ATTEMPTS) {
        throw new BadRequestException(
          `Too many attempts! Contact support at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
        );
      }

      const response = this.generateOtpAndTimestamp();

      const textlocalResponse = this.sendOtp(indianPhone, response.otp);

      const metadata = await this.encryptionService.encryptMetadata(response, [
        ['otp', false],
        ['timestamp', false],
      ]);
      if (!phoneVerification) {
        // Create Phone Verification Data
        await this.createNewPhoneVerification(
          phoneVerificationDto.idNumber,
          KycStep.GENERATE_OTP,
          VerificationStatus.PENDING,
          metadata,
        );
        return `${MESSAGE.OTP_SEND}`; //${ this.appConfigService.env === 'production' ? '' : ' ' + response.otp}
      }

      const updateResult = await this.phoneVerificationRepository.update(
        {
          contactNumber: phoneVerificationDto.idNumber,
        },
        {
          count: phoneVerification.count + 1,
          metaData: metadata,
          verificationStep: KycStep.GENERATE_OTP,
          verificationStatus: VerificationStatus.PENDING,
        },
      );
      return `${MESSAGE.OTP_SEND}`; //${ this.appConfigService.env === 'production' ? '' : ' ' + response.otp}
    }

    // Step -2
    console.log('submit phone otp started');

    if (!phoneVerification) throw new BadRequestException('Generate OTP first');
    if (phoneVerification.verificationStep === KycStep.GENERATE_OTP)
      phoneVerification.count = 0;
    if (phoneVerification?.count >= KYC.MAX_ATTEMPTS) {
      throw new BadRequestException(
        `Too many attempts! Contact support at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
      );
    }

    const isValidated = this.validateOtp(
      phoneVerificationDto.otp,
      phoneVerification.metaData,
    );

    if (!isValidated) {
      await this.phoneVerificationRepository.update(
        { contactNumber: phoneVerificationDto.idNumber },
        {
          count: phoneVerification.count + 1,
          verificationStatus: VerificationStatus.FAILED,
          verificationStep: KycStep.VALIDATE,
        },
      );
      throw new BadRequestException(MESSAGE.INVALID_OTP);
    }

    // After Verified
    await this.phoneVerificationRepository.update(
      { contactNumber: phoneVerificationDto.idNumber },
      {
        count: phoneVerification.count + 1,
        verificationStatus: VerificationStatus.APPROVED,
        verificationStep: KycStep.VALIDATE,
      },
    );

    return {
      isValidated,
      verificationId: phoneVerification.id,
      kycType: phoneVerificationDto.kycType,
      idNumber: phoneVerificationDto.idNumber,
    };
  }
}
// commit changes
