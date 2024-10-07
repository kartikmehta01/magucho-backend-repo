import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InvoiceServiceInterface } from './interfaces/invoice.service.interface';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { Public } from 'src/common/decorators/public.decorator';
import { BookingData } from './dtos/booking-data.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { ReportFilterDto } from './dtos/report-filter.dto';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';

@ApiTags('Invoice')
@Controller('invoice')
export class InvoiceController {
  constructor(
    @Inject('InvoiceServiceInterface')
    private readonly invoiceService: InvoiceServiceInterface,
  ) {}

  @Post('/booking')
  @Public()
  createBookingInvoices(@Body() data: BookingData) {
    return this.invoiceService.createBookingInvoices(data);
  }

  // Testing create booking invoice pdf
  @Public()
  @Post('/create-booking-invoice-pdf/:invoiceId')
  @UseInterceptors(TransactionInterceptor)
  createBookingInvoicePdf(@Param('invoiceId') invoiceId: string) {
    return this.invoiceService.createMockBookingInvoicePdf(
      invoiceId,
      '123456789',
    );
  }

  @Post('/reports')
  @Roles(Role.ADMIN, Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  async getReports(
    @Body() filter: ReportFilterDto,
    @GetUser() user: AuthPayload,
    @Res() res: Response,
  ) {
    if (user.active_role === Role.VENDOR) {
      filter.companyId = user.active_companyId;
    }
    const csvString = await this.invoiceService.getReports(filter);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=reports.csv');
    res.send(csvString);
  }

  // @Get('/:id')
  // @ApiBearerAuth()
  // @Roles(Role.ADMIN, Role.VENDOR)
  // @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  // getPayoutDetails(@Param('id') id: string, @GetUser() user: AuthPayload) {
  //   return this.invoiceService.getPayoutDetails(id, user);
  // }

  // @Post('/')
  // @ApiBearerAuth()
  // @Roles(Role.ADMIN)
  // @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  // createPayout(@Body() payoutDto: PayoutDto, @GetUser() user: AuthPayload) {
  //   return this.invoiceService.addPayout(payoutDto, user);
  // }
}
