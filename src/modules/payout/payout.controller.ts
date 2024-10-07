import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseInterceptors,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { PayoutServiceInterface } from './interfaces/payout.service.interface';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { formatQuery } from 'src/common/utility';
import { Payout } from '../entities';
import { TransactionBaseFilterDto } from 'src/common/dtos/transaction-base-filter.dto';
import { PayoutDto } from './dtos/payout.dto';
import { ActiveGuard } from 'src/authentication/active.guard';

@ApiTags('Payout')
@Controller('payout')
export class PayoutController {
  constructor(
    @Inject('PayoutServiceInterface')
    private readonly payoutService: PayoutServiceInterface,
  ) {}

  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/ready-for-settlement')
  getTransactionsReadyForSettlement(
    @Query() filter: TransactionBaseFilterDto,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.payoutService.getTransactionsReadyForSettlement(filter);
  }

  @Get('/sales')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getSales(
    @Query() filter: TransactionBaseFilterDto,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    if (user.active_role === Role.VENDOR) {
      filter.where.companyId = user.active_companyId;
    }
    return this.payoutService.getSales(filter);
  }

  @Get('/')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  findAllPayouts(
    @Query() filter: BaseFilterDto<Payout>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    if (user.active_role === Role.VENDOR) {
      filter.where.companyId = user.active_companyId;
    }
    return this.payoutService.findAllPayouts(filter, user);
  }

  @Get('/:id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getPayoutDetails(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.payoutService.getPayoutDetails(id, user);
  }

  @Post('/')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Payout')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createPayout(@Body() payoutDto: PayoutDto, @GetUser() user: AuthPayload) {
    return this.payoutService.addPayout(payoutDto, user);
  }

  @Patch('/:id')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Payout')
  @ApiBody({ type: PayoutDto })
  @UseGuards(ActiveGuard)
  updatePayout(
    @Param('id') id: string,
    @Body() updatePayoutDto: PayoutDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.payoutService.updatePayout(id, updatePayoutDto, user);
  }

  // @Get('/booking/:bookingId/requests/:id')
  // @Roles(Role.VENDOR, Role.ADMIN)
  // @ApiBearerAuth()
  // @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  // getRefundRequestDetails(
  //   @Param('id') id: string,
  //   @Param('bookingId') bookingId: string,
  //   @GetUser() user: AuthPayload,
  // ) {
  //   return this.payoutService.getRefundRequestDetails(id, bookingId, user);
  // }
}
