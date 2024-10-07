import {
  Controller,
  Post,
  Body,
  Inject,
  Get,
  Param,
  Query,
  BadRequestException,
  ForbiddenException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { ValidateIdentityDto } from './dto/validate-identity.dto';
import { KycServiceInterface } from './interfaces/kyc.service.interfaces';
import { Public } from 'src/common/decorators/public.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { KycAssetType } from 'src/common/types/kyc.type';
import { CompanyVerificationDto } from './dto/verification.dto';
import { BankVerificationDto } from './dto/bank-verification.dto';
import { PhoneVerificationDto } from './dto/phone-verification.dto';
import { ActiveGuard } from 'src/authentication/active.guard';

@ApiTags('kyc')
@Controller('kyc')
export class KycController {
  constructor(
    @Inject('KycServiceInterface')
    private readonly kycService: KycServiceInterface,
  ) {}

  @Get('/validation-list')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiQuery({ name: 'companyId', required: false })
  getValidationList(
    @Query('companyId') companyId: string,
    @GetUser() user: AuthPayload,
  ) {
    const cId =
      user.active_role === Role.ADMIN ? companyId : user.active_companyId;
    return this.kycService.getValidationList(cId);
  }

  @Post()
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.VERIFY_SUCCESS)
  @UseGuards(ActiveGuard)
  validateIdentity(
    @Body() identityDto: ValidateIdentityDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.kycService.validate(identityDto, user, KycAssetType.COMPANY);
  }

  @Post('/verifications/bank-account')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.VERIFY_SUCCESS, 'Bank Account')
  @UseGuards(ActiveGuard)
  verifyBankAccount(
    @Body() bankAccountDto: BankVerificationDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.kycService.verifyBankAccount(bankAccountDto, user);
  }

  @Post('/verifications/phone')
  @Public()
  @ResponseMessage(MESSAGE.VERIFY_SUCCESS, 'Phone')
  verifyPhone(@Body() phoneDto: PhoneVerificationDto) {
    return this.kycService.verifyPhone(phoneDto);
  }

  @Get('/verifications/:companyId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getVerification(@Param('companyId') companyId: string) {
    return this.kycService.findVerificationByCompany(companyId);
  }

  @Post('/verification-reset-count/:verificationId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.RESET_SUCCESS, 'Verification Count')
  @UseGuards(ActiveGuard)
  resetVerificationCount(@Param('verificationId') verificationId: string) {
    return this.kycService.resetVerificationCount(verificationId);
  }

  @Post('/user/verification-reset-count/:verificationId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.RESET_SUCCESS, 'Verification Count')
  @UseGuards(ActiveGuard)
  resetUserVerificationCount(@Param('verificationId') verificationId: string) {
    return this.kycService.resetUserVerificationCount(verificationId);
  }

  @Get('/verifications/details/:id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getVerificationDetails(@Param('id') id: string) {
    return this.kycService.findVerificationDetails(id);
  }

  @Post('/verifications/:companyId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Company Verification')
  @UseGuards(ActiveGuard)
  updateVerification(
    @Param('companyId') companyId: string,
    @Body() updateDto: CompanyVerificationDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.kycService.updateCompanyVerification(
      updateDto,
      companyId,
      user.id,
    );
  }

  @Get('/validation-list/user')
  @ApiBearerAuth()
  @Roles(Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getUserValidationList(@GetUser() user: AuthPayload) {
    return this.kycService.getUserValidationList(user.id);
  }

  @Post('/user')
  @ApiBearerAuth()
  @Roles(Role.CUSTOMER, Role.VENDOR)
  @ResponseMessage(MESSAGE.VERIFY_SUCCESS)
  @UseGuards(ActiveGuard)
  validateUserIdentity(
    @Body() identityDto: ValidateIdentityDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.kycService.validate(identityDto, user, KycAssetType.USER);
  }

  @Get('/verifications/user/:userId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getUserVerification(
    @Param('userId') userId: string,
    @GetUser() user: AuthPayload,
  ) {
    if (userId !== user.id && user.active_role !== Role.ADMIN) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    return this.kycService.findVerificationByUser(userId);
  }

  @Get('/verifications/user/details/:id')
  @ApiBearerAuth()
  @Roles(Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getUserVerificationDetails(@Param('id') id: string) {
    return this.kycService.findUserVerificationDetails(id);
  }
}
