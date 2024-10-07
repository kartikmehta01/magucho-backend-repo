import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  Patch,
  UseInterceptors,
  UseGuards,
  Headers,
} from '@nestjs/common';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE, RAZORPAY_SIGNATURE_KEY } from 'src/common/constants';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { RefundServiceInterface } from './interfaces/refund.service.interface';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { RefundRequestDto } from './dtos/refund-request.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { formatQuery } from 'src/common/utility';
import { RefundRequest } from '../entities';
import { RefundDto } from './dtos/refund.dto';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { ActiveGuard } from 'src/authentication/active.guard';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Refund')
@Controller('refund')
export class RefundController {
  constructor(
    @Inject('RefundServiceInterface')
    private readonly refundService: RefundServiceInterface,
  ) {}

  @Get('/')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getRefunds(
    @Query() filter: BaseFilterDto<RefundDto>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.refundService.getAllRefunds(filter, user);
  }

  @Get('/booking/:bookingId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getNetRefundOfBooking(@Param('bookingId') bookingId: string) {
    return this.refundService.getNetRefundGivenForBooking(bookingId);
  }

  @Patch('/:id/retry')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Refund')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  retryRefund(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.refundService.retryRefund(id, user);
  }

  @Post('/booking/:bookingId/requests')
  @ApiBearerAuth()
  @Roles(Role.CUSTOMER)
  @ResponseMessage(MESSAGE.ISSUE_RAISED)
  @UseGuards(ActiveGuard)
  createRefundRequest(
    @Param('bookingId') bookingId: string,
    @Body() refundRequestDto: RefundRequestDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.refundService.addRefundRequest(
      bookingId,
      refundRequestDto,
      user,
    );
  }

  @Patch('requests/:id')
  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Issue')
  @ApiBody({ type: RefundRequestDto })
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateRequestStatus(
    @Param('id') requestId: string,
    @Body() updateRequestStatusDto: RefundRequestDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.refundService.updateRequestStatus(
      requestId,
      updateRequestStatusDto,
      user,
    );
  }

  @Get('/requests')
  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getRefundRequests(
    @Query() filter: BaseFilterDto<RefundRequest>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.refundService.findRefundRequests(filter, user);
  }

  @Get('/booking/:bookingId/requests')
  @Roles(Role.CUSTOMER, Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getRefundRequestOfBooking(@Param('bookingId') bookingId: string) {
    return this.refundService.getRefundRequestOfBooking(bookingId);
  }

  @Get('/booking/:bookingId/requests/:id')
  @Roles(Role.VENDOR, Role.ADMIN, Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getRefundRequestDetails(
    @Param('id') id: string,
    @Param('bookingId') bookingId: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.refundService.getRefundRequestDetails(id, bookingId, user);
  }

  @Public()
  @Post('/refund-update')
  @UseInterceptors(TransactionInterceptor)
  updateRefund(@Body() data: any, @Headers() headers) {
    const signature = headers[RAZORPAY_SIGNATURE_KEY];
    console.log('webhook data', data);
    return this.refundService.validateAndUpdateRefund(data, signature);
  }
}
