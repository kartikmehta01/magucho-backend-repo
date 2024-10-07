import {
  Controller,
  Post,
  Body,
  Inject,
  UseGuards,
  Get,
  Query,
  Patch,
  Param,
  Delete,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { VendorRequestDto } from './dto/vendor-request.dto';
import { VendorServiceInterface } from './interfaces/vendor.service.interface';
import { Public } from 'src/common/decorators/public.decorator';
import { VendorRequest } from '../entities';
import { MESSAGE } from 'src/common/constants';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { formatQuery } from 'src/common/utility';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { VendorRequestStatus } from 'src/common/types/vendor-request-status';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { GetUser } from 'src/authentication/get-user.decorator';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UserServiceInterface } from '../user/interfaces/user.service.interface';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { ReferralRequestFilterDto } from './dto/referral-request-filter.dto';
import { DeleteReferralRequestDto } from './dto/delete-referral-request.dto';
import { JoiPipe } from 'nestjs-joi';
import * as Joi from 'joi';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { ActiveGuard } from 'src/authentication/active.guard';
import { RecaptchaGuard } from 'src/authentication/recaptcha.guard';

@ApiTags('Vendor')
@Controller('vendor')
export class VendorController {
  constructor(
    @Inject('VendorServiceInterface')
    private readonly vendorService: VendorServiceInterface,
    @Inject('UserServiceInterface')
    private readonly userService: UserServiceInterface,
  ) {}

  @Post('/requests')
  @Public()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Vendor Request')
  @UseGuards(RecaptchaGuard)
  createRequest(@Body() createVendorRequestDto: VendorRequestDto) {
    return this.vendorService.createRequest(createVendorRequestDto);
  }

  @Get('/requests')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  findAll(@Query() filter: BaseFilterDto<VendorRequest>) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    if (!filter.where || !filter.where['status']) {
      filter.where['status$ne'] = VendorRequestStatus.APPROVED;
    }
    return this.vendorService.findAllRequests(filter);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Vendor Request')
  @Patch('/requests/:id/:status')
  @UseGuards(ActiveGuard)
  updateRequest(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Param(
      'status',
      new JoiPipe(
        Joi.string()
          .valid(...Object.values(VendorRequestStatus))
          .required(),
      ),
    )
    status: VendorRequestStatus,
  ) {
    return this.vendorService.updateRequestStatus(id, status, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/requests/:id')
  getRequestById(@Param('id') id: string) {
    return this.vendorService.findRequest(id);
  }

  @Get('/referral-requests')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getAssetReferralRequests(
    @Query() filter: ReferralRequestFilterDto,
    @GetUser() vendor: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
      source: 'Array',
    });
    return this.vendorService.getAssetReferralRequests(
      filter,
      vendor.active_companyId,
    );
  }

  @Delete('/referral-requests/:id')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Referral Request')
  @UseGuards(ActiveGuard)
  removeReferralRequests(
    @Param('id') id: string,
    @Body() data: DeleteReferralRequestDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.vendorService.removeReferralRequest(id, data.assetType, user);
  }

  @Patch('/referral-requests/:id/change-status')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Referral Request')
  @ApiBody({ type: AssetReferralDto })
  @UseGuards(ActiveGuard)
  updateReferralRequestStatus(
    @Param('id') referralId: string,
    @Body() updateReferralStatusDto: AssetReferralDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.vendorService.updateReferralRequestStatus(
      referralId,
      updateReferralStatusDto,
      user,
    );
  }

  @Get('/referral-requests/:id/history')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getReferralRequestHistory(@Param('id') id: string) {
    return this.vendorService.getReferralRequestHistory(id);
  }

  @Post('/')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Vendor')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  create(@Body() data: CreateVendorDto, @GetUser() user: AuthPayload) {
    return this.vendorService.create(data, user);
  }

  @Patch('/:id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Vendor')
  @UseGuards(ActiveGuard)
  update(
    @Param('id') id: string,
    @Body() data: CreateVendorDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.vendorService.update(id, data, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/user-reviews/:userId')
  getUserReviewDetails(
    @Param('userId') userId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.getUserReviewDetails(user.id, userId, false);
  }
}
